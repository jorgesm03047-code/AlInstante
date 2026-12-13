export const PEY_TEST_CENTS = 1;
export const PEY_TEST_AMOUNT = "0.01";
export const PEY_TEST_LIMIT_MESSAGE = "Cada cobro de prueba está limitado a $0.01 MXN.";

export const isToken = (value: unknown): value is string =>
  typeof value === "string" && value.length === 36 &&
  /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(value);

export function parseCents(value: string) {
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(value)) return null;
  const [whole, decimals = ""] = value.split(".");
  const cents = Number(whole) * 100 + Number(decimals.padEnd(2, "0"));
  return cents > 0 && cents <= 100_000_000 ? cents : null;
}

export const money = (cents: number) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(cents / 100);


export const CODI_EXPIRATION_SECONDS = 60 * 60;
export const CODI_CONFIRMATION_GRACE_MS = 2 * 60 * 1000;

const paymentDateFormatter = new Intl.DateTimeFormat("es-MX", {
  timeZone: "America/Mexico_City",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function formatPaymentDate(iso: string) {
  return `${paymentDateFormatter.format(new Date(iso))} (CDMX)`;
}
