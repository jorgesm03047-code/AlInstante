import { ImageResponse } from "next/og";
import { BRAND_ICON_DATA_URI } from "./brand-icon";

export type CardInput = {
  merchantName: string;
  amount: string;
  concept: string;
  paid?: boolean;
  demo?: boolean;
};

export function renderChargeCard({ merchantName, amount, concept, paid = false, demo = false }: CardInput) {
  const safeMerchant = merchantName.slice(0, 48);
  const safeConcept = concept.slice(0, 48);
  const safeAmount = amount.slice(0, 24);

  return new ImageResponse(
    (
      <div
        style={{
          width: "900px",
          height: "900px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          background: "#ffffff",
          color: "#102a4a",
          fontFamily: "sans-serif",
          border: "18px solid #f4f7fc",
          position: "relative",
        }}
      >
        {/* Top subtle blue brand bar */}
        <div
          style={{
            width: "100%",
            height: "14px",
            background: "linear-gradient(90deg, #102a4a 0%, #1954cd 60%, #3b82f6 100%)",
          }}
        />

        {/* Centered content: Logo + Name -> Price -> Concept */}
        <div
          style={{
            flex: 1,
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "56px 64px",
            textAlign: "center",
          }}
        >
          {/* Logo + ALInstante */}
          <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            <img
              src={BRAND_ICON_DATA_URI}
              width={82}
              height={74}
              style={{ width: "82px", height: "74px", objectFit: "contain" }}
              alt=""
            />
            <div style={{ display: "flex", fontSize: "56px", fontWeight: 800, letterSpacing: "-1.5px" }}>
              <span style={{ color: "#102a4a" }}>AL</span>
              <span style={{ color: "#1954cd" }}>Instante</span>
            </div>
          </div>

          {demo && (
            <span style={{ marginTop: "20px", fontSize: "26px", fontWeight: 800, color: "#1954cd" }}>
              DEMOSTRACIÓN · SIN VALIDEZ DE PAGO
            </span>
          )}

          {/* Merchant name subtle */}
          <span
            style={{
              marginTop: "14px",
              fontSize: "24px",
              fontWeight: 600,
              color: "#5b708b",
            }}
          >
            {safeMerchant}
          </span>

          {/* Thin blue accent divider */}
          <div
            style={{
              width: "76px",
              height: "5px",
              borderRadius: "999px",
              background: "#1954cd",
              marginTop: "42px",
              marginBottom: "42px",
            }}
          />

          {/* Price */}
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: "14px" }}>
            <span
              style={{
                fontSize: "104px",
                fontWeight: 800,
                letterSpacing: "-4px",
                lineHeight: 1,
                color: "#102a4a",
              }}
            >
              {safeAmount}
            </span>
            <span style={{ fontSize: "34px", fontWeight: 700, color: "#1954cd" }}>MXN</span>
          </div>

          {/* Concept */}
          <div
            style={{
              marginTop: "32px",
              padding: "16px 32px",
              borderRadius: "999px",
              background: "#f2f6fd",
              border: "2px solid #dce7f8",
              fontSize: "34px",
              fontWeight: 700,
              color: "#173760",
              maxWidth: "740px",
            }}
          >
            {safeConcept}
          </div>

          {paid && (
            <div
              style={{
                marginTop: "28px",
                padding: "10px 24px",
                borderRadius: "999px",
                background: "#e1f3e7",
                color: "#17613e",
                fontSize: "24px",
                fontWeight: 700,
              }}
            >
              {demo ? "Pago simulado" : "Pago confirmado"}
            </div>
          )}
        </div>

        {/* Bottom subtle blue line */}
        <div
          style={{
            width: "100%",
            height: "10px",
            background: "#edf3fc",
          }}
        />
      </div>
    ),
    {
      width: 900,
      height: 900,
    }
  );
}
