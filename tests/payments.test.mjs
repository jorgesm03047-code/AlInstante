import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { Webhook } from "standardwebhooks";
import { parseCents } from "../lib/payment.ts";
import { createDemoChargeInput, createSeedDemoCharges, transitionDemoCharge } from "../lib/demo.ts";

async function setupDb() {
  const sql = new PGlite();
  await sql.exec(
    "create schema auth; create table auth.users(id uuid primary key); create role anon; create role authenticated; create role service_role;"
  );
  for (const file of ["001_init.sql", "002_register_merchant.sql", "003_cancel_charge.sql", "004_restrict_payment_data.sql", "005_hosted_payment.sql"]) {
    await sql.exec(await readFile(new URL(`../supabase/migrations/${file}`, import.meta.url), "utf8"));
  }
  return sql;
}

test("importe exacto en centavos y límites de Pey", () => {
  assert.equal(parseCents("80.01"), 8001);
  assert.equal(parseCents("0.01"), 1);
  assert.equal(parseCents("1000000"), 100000000);
  for (const amount of ["0", "-1", "1e2", "1.001", "1000000.01"]) {
    assert.equal(parseCents(amount), null);
  }
});

test("reclamo único, fin de vigencia, reconciliación y confirmación idempotente", async () => {
  const sql = await setupDb();
  try {
    const {
      rows: [c],
    } = await sql.query(`
      with m as (insert into merchants(name,pey_account_id) values ('Fonda','test-account') returning id)
      insert into charges(merchant_id,phone,cents,concept)
      select id,'5512345678',8000,'Desayuno' from m returning id,token`);
    const check = async () => (await sql.query("select (claim_payment($1)).id as id", [c.token])).rows[0].id;
    const claims = await Promise.all([check(), check()]);
    assert.equal(claims.filter(Boolean).length, 1);
    const first = claims.find(Boolean);
    assert.equal(await check(), null);

    // Waiting attempt cannot be replaced until expired + 2 minutes AND explicitly checked.
    await sql.query("update attempts set state='waiting', expires_at=now()-interval '3 minutes' where id=$1", [first]);
    assert.equal(await check(), null);
    const second = (await sql.query("select (claim_payment($1,$2)).id as id", [c.token, first])).rows[0].id;
    assert.ok(second && second !== first);

    const confirm = async (event, cents, account, ref = "ref") =>
      (
        await sql.query("select confirm_payment($1,$2,'txn',$3,$4,$5,now()) as paid", [
          event,
          second,
          account,
          cents,
          ref,
        ])
      ).rows[0].paid;

    assert.equal(await confirm("wrong-amount", 7999, "test-account"), false);
    assert.equal(await confirm("wrong-account", 8000, "different"), false);

    // Late reconciliation via lookup followed by delayed webhook stays idempotent and keeps first reference.
    assert.equal(await confirm("lookup:txn", 8000, "test-account", "ref-lookup"), true);
    assert.equal(await confirm("lookup:txn", 8000, "test-account", "ref-lookup"), true);
    assert.equal(await confirm("wh_delayed_1", 8000, "test-account", "ref-webhook"), true);
    assert.equal(await check(), null);
    assert.equal((await sql.query("select count(*)::int as n from payment_events")).rows[0].n, 2);
    assert.equal((await sql.query("select reference from charges where id=$1", [c.id])).rows[0].reference, "ref-lookup");

    await sql.exec("set role anon");
    await assert.rejects(sql.query("select claim_payment($1)", [c.token]), /permission denied/);
  } finally {
    await sql.close();
  }
});

test("register_merchant es idempotente y bloquea nombres inválidos o roles no autorizados", async () => {
  const sql = await setupDb();
  try {
    const userId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
    await sql.query("insert into auth.users(id) values ($1)", [userId]);

    const [first, second] = await Promise.all([
      sql.query("select register_merchant($1, '  Mesa Norte  ') as id", [userId]),
      sql.query("select register_merchant($1, 'Otro Nombre') as id", [userId]),
    ]);
    assert.equal(first.rows[0].id, second.rows[0].id);
    assert.equal((await sql.query("select count(*)::int as n from merchants")).rows[0].n, 1);
    assert.equal((await sql.query("select name from merchants")).rows[0].name, "Mesa Norte");

    await assert.rejects(sql.query("select register_merchant($1, '   ')", [userId]), /Invalid merchant name/);

    await sql.exec("set role authenticated");
    await assert.rejects(sql.query("select register_merchant($1, 'Test')", [userId]), /permission denied/);
  } finally {
    await sql.close();
  }
});

test("cancel_charge protege cobros en curso o pagados y bloquea nuevos intentos tras cancelar", async () => {
  const sql = await setupDb();
  try {
    const {
      rows: [m1],
    } = await sql.query("insert into merchants(name,pey_account_id) values ('Comercio 1','acc-1') returning id");
    const {
      rows: [m2],
    } = await sql.query("insert into merchants(name,pey_account_id) values ('Comercio 2','acc-2') returning id");
    const {
      rows: [cPending],
    } = await sql.query(
      "insert into charges(merchant_id,phone,cents,concept) values ($1,'5512345678',5000,'Pan') returning id,token",
      [m1.id]
    );
    const {
      rows: [cActive],
    } = await sql.query(
      "insert into charges(merchant_id,phone,cents,concept) values ($1,'5512345678',9000,'Café') returning id,token",
      [m1.id]
    );

    // Other merchant cannot cancel.
    assert.equal(
      (await sql.query("select cancel_charge($1,$2) as res", [m2.id, cPending.token])).rows[0].res,
      "not_found"
    );

    // Pending charge can be cancelled idempotently and cannot be claimed afterward.
    assert.equal(
      (await sql.query("select cancel_charge($1,$2) as res", [m1.id, cPending.token])).rows[0].res,
      "cancelled"
    );
    assert.equal(
      (await sql.query("select cancel_charge($1,$2) as res", [m1.id, cPending.token])).rows[0].res,
      "cancelled"
    );
    assert.equal((await sql.query("select (claim_payment($1)).id as id", [cPending.token])).rows[0].id, null);

    // Active sending/waiting charge cannot be cancelled.
    const attemptId = (await sql.query("select (claim_payment($1)).id as id", [cActive.token])).rows[0].id;
    assert.ok(attemptId);
    assert.equal(
      (await sql.query("select cancel_charge($1,$2) as res", [m1.id, cActive.token])).rows[0].res,
      "in_progress"
    );

    // Once confirmed paid, cancellation returns 'paid'.
    assert.equal(
      (await sql.query("select confirm_payment('ev-1',$1,'tx-1','acc-1',9000,'ref-1',now()) as ok", [attemptId]))
        .rows[0].ok,
      true
    );
    assert.equal(
      (await sql.query("select cancel_charge($1,$2) as res", [m1.id, cActive.token])).rows[0].res,
      "paid"
    );

    await sql.exec("set role anon");
    await assert.rejects(sql.query("select cancel_charge($1,$2)", [m1.id, cPending.token]), /permission denied/);
  } finally {
    await sql.close();
  }
});

test("verificación de firma Standard Webhooks para /api/pey", () => {
  const testKeyBytes = Buffer.from("alinstante-unit-test-webhook-key");
  const wrongKeyBytes = Buffer.from("alinstante-wrong-unit-test-key!!");
  const wh = new Webhook(testKeyBytes.toString("base64"));
  const payload = JSON.stringify({
    type: "codi.pn.payment_received",
    amount: 80,
    transactionId: "tx_123",
    bankAccountId: "acc_1",
    datePaid: Math.floor(Date.now() / 1000),
    metadata: { externalMetadata: { attemptId: "11111111-1111-4111-8111-111111111111" } },
  });
  const msgId = "msg_test_1";
  const now = new Date();
  const signature = wh.sign(msgId, now, payload);
  const headers = {
    "webhook-id": msgId,
    "webhook-timestamp": String(Math.floor(now.getTime() / 1000)),
    "webhook-signature": signature,
  };

  const verified = wh.verify(payload, headers);
  assert.equal(verified.transactionId, "tx_123");
  assert.throws(() => wh.verify(payload.replace("80", "90"), headers));
  assert.throws(() => new Webhook(wrongKeyBytes.toString("base64")).verify(payload, headers));
});

test("modo demo aislado: creación, transiciones y protección contra cambios inválidos", () => {
  assert.equal(createDemoChargeInput("0", "Pan", "5512345678"), null);
  assert.equal(createDemoChargeInput("50", "Pan", "12345"), null);
  const created = createDemoChargeInput("120.50", "Tamales", "55-1234-5678");
  assert.ok(created);
  assert.equal(created.cents, 12050);
  assert.equal(created.phone, "5512345678");
  assert.equal(created.state, "pending");

  let list = [created, ...createSeedDemoCharges()];
  const waiting = transitionDemoCharge(list, created.token, "waiting");
  assert.equal(waiting.updated?.state, "waiting");
  list = waiting.charges;

  // Cannot cancel while waiting.
  const blockedCancel = transitionDemoCharge(list, created.token, "cancelled");
  assert.equal(blockedCancel.error, "in_progress");

  // Confirming payment sets DEMO reference and locks state.
  const paid = transitionDemoCharge(list, created.token, "paid");
  assert.equal(paid.updated?.state, "paid");
  assert.match(paid.updated?.reference ?? "", /^DEMO-CODI-\d{6}$/);
  list = paid.charges;

  const afterPaid = transitionDemoCharge(list, created.token, "cancelled");
  assert.equal(afterPaid.updated?.state, "paid");
});

test("cabeceras de seguridad HTTP y no-store en rutas sensibles", async () => {
  const { default: config } = await import("../next.config.ts");
  assert.equal(config.poweredByHeader, false);
  const rules = await config.headers();
  const globalRule = rules.find((r) => r.source === "/:path*");
  assert.ok(globalRule);
  const keys = new Set(globalRule.headers.map((h) => h.key));
  for (const required of [
    "Content-Security-Policy",
    "X-Content-Type-Options",
    "X-Frame-Options",
    "Referrer-Policy",
    "Permissions-Policy",
    "Strict-Transport-Security",
  ]) {
    assert.ok(keys.has(required), `Falta cabecera ${required}`);
  }
  const panelRule = rules.find((r) => r.source === "/panel");
  assert.equal(panelRule?.headers?.[0]?.key, "Cache-Control");
  assert.match(panelRule?.headers?.[0]?.value ?? "", /no-store/);
});

test("el QR y la notificación comparten el bloqueo y el QR se confirma una sola vez", async () => {
  const sql = await setupDb();
  try {
    const { rows: [charge] } = await sql.query(`
      with m as (insert into merchants(name, pey_account_id) values ('Tienda', 'receiver') returning id)
      insert into charges(merchant_id, cents, phone, concept)
      select id, 1, '0000000000', 'Prueba' from m returning token, merchant_id
    `);
    const push = async () =>
      (await sql.query("select (claim_payment($1)).id as id", [charge.token])).rows[0].id;
    const qr = async (checked = null, account = "receiver") =>
      (await sql.query("select (claim_hosted_payment($1,$2,$3)).id as id", [charge.token, checked, account])).rows[0].id;

    const pushId = await push();
    assert.equal(await qr(), null);
    await sql.query("update attempts set state='waiting', expires_at=now()+interval '1 hour' where id=$1", [pushId]);
    assert.equal(await qr(pushId), null);

    await sql.query("update attempts set expires_at=now()-interval '3 minutes' where id=$1", [pushId]);
    assert.equal(await qr(), null);
    await assert.rejects(qr(pushId, "unexpected"), /receiving account changed/);
    const claims = await Promise.all([qr(pushId), qr(pushId), push()]);
    const id = claims.find(Boolean);
    assert.ok(id);
    assert.equal(claims.filter(Boolean).length, 1);

    await sql.query("update attempts set state='waiting', hosted_link_id='hosted-link' where id=$1", [id]);
    const claimAfterQr = await sql.query("select (claim_payment($1,$2)).id as id", [charge.token, id]);
    assert.equal(claimAfterQr.rows[0].id, null);
    const cancel = await sql.query("select cancel_charge($1,$2) as result", [charge.merchant_id, charge.token]);
    assert.equal(cancel.rows[0].result, "in_progress");
    const confirm = async (event, link, amount) =>
      (await sql.query("select confirm_hosted_payment($1,$2,$3,'txn',$4,'ref',now()) as ok", [
        event, id, link, amount,
      ])).rows[0].ok;
    assert.equal(await confirm("wrong-link", "other", 1), false);
    assert.equal(await confirm("wrong-amount", "hosted-link", 2), false);
    assert.equal(await confirm("event", "hosted-link", 1), true);
    assert.equal(await confirm("event", "hosted-link", 1), true);
    assert.equal(await push(), null);
    assert.equal(await qr(), null);
    assert.equal((await sql.query("select count(*)::int as count from payment_events")).rows[0].count, 1);
    assert.ok((await sql.query("select paid_at from charges where token=$1", [charge.token])).rows[0].paid_at);
  } finally {
    await sql.close();
  }
});
