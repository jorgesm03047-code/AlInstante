export type DemoState = "pending" | "waiting" | "paid" | "expired" | "failed" | "cancelled";

export type DemoCharge = {
  id: string;
  token: string;
  merchantName: string;
  phone: string;
  cents: number;
  concept: string;
  createdAt: string;
  state: DemoState;
  reference: string | null;
};

export const DEMO_STORAGE_KEY = "alinstante_demo_charges_v2";
export const DEMO_MERCHANT_NAME = "Café Brava (Demo)";

export function createSeedDemoCharges(): DemoCharge[] {
  const now = Date.now();
  return [
    {
      id: "demo-1",
      token: "11111111-1111-4111-8111-111111111111",
      merchantName: DEMO_MERCHANT_NAME,
      phone: "5512345678",
      cents: 18500,
      concept: "Café y pan de masa madre",
      createdAt: new Date(now - 25 * 60_000).toISOString(),
      state: "paid",
      reference: "DEMO-CODI-842190",
    },
    {
      id: "demo-2",
      token: "22222222-2222-4222-8222-222222222222",
      merchantName: DEMO_MERCHANT_NAME,
      phone: "5587654321",
      cents: 9500,
      concept: "Dos lattes y croissant",
      createdAt: new Date(now - 8 * 60_000).toISOString(),
      state: "pending",
      reference: null,
    },
    {
      id: "demo-3",
      token: "33333333-3333-4333-8333-333333333333",
      merchantName: DEMO_MERCHANT_NAME,
      phone: "5544332211",
      cents: 32000,
      concept: "Bolsa de café en grano 500g",
      createdAt: new Date(now - 90 * 60_000).toISOString(),
      state: "expired",
      reference: null,
    },
  ];
}

export function loadDemoCharges(): DemoCharge[] {
  if (typeof window === "undefined") return createSeedDemoCharges();
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) {
      const seed = createSeedDemoCharges();
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error("Formato inválido");
    return parsed;
  } catch {
    const seed = createSeedDemoCharges();
    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(seed));
    } catch {
      // Ignore storage quota errors in private browsing.
    }
    return seed;
  }
}

export function saveDemoCharges(charges: DemoCharge[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(charges.slice(0, 30)));
  } catch {
    // Ignore storage quota errors.
  }
}

export function resetDemoCharges(): DemoCharge[] {
  const seed = createSeedDemoCharges();
  saveDemoCharges(seed);
  return seed;
}

function parseDemoCents(value: string) {
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(value)) return null;
  const [whole, decimals = ""] = value.split(".");
  const cents = Number(whole) * 100 + Number(decimals.padEnd(2, "0"));
  return cents > 0 && cents <= 100_000_000 ? cents : null;
}

export function createDemoChargeInput(amount: string, concept: string, rawPhone: string): DemoCharge | null {
  const cents = parseDemoCents(amount.trim());
  const phone = rawPhone.replace(/[\s()-]/g, "");
  const cleanConcept = concept.trim();
  if (!cents || !/^\d{10}$/.test(phone) || !cleanConcept || cleanConcept.length > 40) return null;
  const token = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now().toString(16).padStart(8, "0")}-demo-4000-8000-000000000000`;
  return {
    id: `demo-${token.slice(0, 8)}`,
    token,
    merchantName: DEMO_MERCHANT_NAME,
    phone,
    cents,
    concept: cleanConcept,
    createdAt: new Date().toISOString(),
    state: "pending",
    reference: null,
  };
}

export function transitionDemoCharge(
  charges: DemoCharge[],
  token: string,
  nextState: DemoState
): { charges: DemoCharge[]; updated: DemoCharge | null; error?: string } {
  const index = charges.findIndex((c) => c.token === token);
  if (index === -1) return { charges, updated: null, error: "not_found" };
  const current = charges[index];

  if (current.state === "paid") {
    return { charges, updated: current };
  }
  if (nextState === "cancelled") {
    if (current.state === "waiting") {
      return { charges, updated: null, error: "in_progress" };
    }
  }
  if (current.state === "cancelled" && nextState !== "cancelled") {
    return { charges, updated: current, error: "cancelled" };
  }

  const reference =
    nextState === "paid"
      ? current.reference ?? `DEMO-CODI-${String(Math.floor(100000 + Math.random() * 900000))}`
      : current.reference;

  const updated: DemoCharge = { ...current, state: nextState, reference };
  const next = charges.slice();
  next[index] = updated;
  return { charges: next, updated };
}
