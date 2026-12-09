import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { parseCents } from "../lib/payment.ts";

test("importe exacto en centavos y límites de Pey", () => {
  assert.equal(parseCents("80.01"), 8001);
  assert.equal(parseCents("0.01"), 1);
  assert.equal(parseCents("1000000"), 100000000);
  for (const amount of ["0","-1","1e2","1.001","1000000.01"])
    assert.equal(parseCents(amount), null);
});

test("reclamo único, fin de vigencia y confirmación idempotente", async () => {
  const sql = new PGlite();
  try {
    await sql.exec("create schema auth; create table auth.users(id uuid primary key); create role anon; create role authenticated; create role service_role;");
    await sql.exec(await readFile(new URL("../supabase/migrations/001_init.sql", import.meta.url), "utf8"));
    const {rows:[c]} = await sql.query(`
      with m as (insert into merchants(name,pey_account_id) values ('Fonda','test-account') returning id)
      insert into charges(merchant_id,phone,cents,concept)
      select id,'5512345678',8000,'Desayuno' from m returning id,token`);
    const check = async () => (await sql.query("select (claim_payment($1)).id as id", [c.token])).rows[0].id;
    const claims = await Promise.all([check(),check()]);
    assert.equal(claims.filter(Boolean).length,1);
    const first = claims.find(Boolean);
    assert.equal(await check(),null);
    await sql.query("update attempts set state='waiting', expires_at=now()-interval '3 minutes' where id=$1",[first]);
    assert.equal(await check(),null);
    const second = (await sql.query("select (claim_payment($1,$2)).id as id",[c.token,first])).rows[0].id;
    assert.ok(second && second !== first);
    const confirm = async (event, cents, account) => (await sql.query(
      "select confirm_payment($1,$2,'txn',$3,$4,'ref',now()) as paid", [event,second,account,cents]
    )).rows[0].paid;
    assert.equal(await confirm("wrong-amount",7999,"test-account"),false);
    assert.equal(await confirm("wrong-account",8000,"different"),false);
    assert.equal(await confirm("event-1",8000,"test-account"),true);
    assert.equal(await confirm("event-1",8000,"test-account"),true);
    assert.equal(await check(),null);
    assert.equal((await sql.query("select count(*)::int as n from payment_events")).rows[0].n,1);
    assert.equal((await sql.query("select reference from charges where id=$1",[c.id])).rows[0].reference,"ref");
    await sql.exec("set role anon");
    await assert.rejects(sql.query("select claim_payment($1)",[c.token]),/permission denied/);
  } finally {
    await sql.close();
  }
});
