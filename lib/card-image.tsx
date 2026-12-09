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
  const safeMerchant = merchantName.slice(0, 60);
  const safeConcept = concept.slice(0, 50);
  const safeAmount = amount.slice(0, 24);

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "48px 56px",
          background: "linear-gradient(145deg, #0d2340 0%, #143662 55%, #18447c 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top bar: Logo + ALInstante + badge */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "68px",
                height: "68px",
                borderRadius: "18px",
                background: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 10px 28px rgba(0,0,0,0.22)",
              }}
            >
              <img src={BRAND_ICON_DATA_URI} width="46" height="43" alt="" />
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: "40px", fontWeight: 800, letterSpacing: "-1px" }}>
                <span>AL</span>
                <span style={{ color: "#7db2ff" }}>Instante</span>
              </div>
              <span style={{ fontSize: "20px", color: "#c2d6f2" }}>{safeMerchant}</span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "12px 22px",
              borderRadius: "999px",
              background: paid ? "rgba(37, 211, 102, 0.22)" : "rgba(255, 255, 255, 0.14)",
              border: paid ? "2px solid rgba(114, 240, 162, 0.65)" : "2px solid rgba(255, 255, 255, 0.22)",
              color: paid ? "#8ef5b6" : "#e6f0ff",
              fontSize: "22px",
              fontWeight: 700,
            }}
          >
            {paid ? "Pago confirmado" : demo ? "Cobro CoDi · Demo" : "Solicitud CoDi"}
          </div>
        </div>

        {/* Center card: Amount + Concept */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "40px 46px",
            borderRadius: "28px",
            background: "#ffffff",
            color: "#102a4a",
            boxShadow: "0 24px 60px rgba(7, 20, 38, 0.35)",
          }}
        >
          <span style={{ fontSize: "22px", fontWeight: 700, color: "#4e6582", textTransform: "uppercase", letterSpacing: "1.5px" }}>
            Monto a pagar
          </span>
          <div style={{ display: "flex", alignItems: "baseline", gap: "14px", marginTop: "6px" }}>
            <span style={{ fontSize: "88px", fontWeight: 800, letterSpacing: "-3px", lineHeight: 1.02 }}>
              {safeAmount}
            </span>
            <span style={{ fontSize: "32px", fontWeight: 700, color: "#4e6582" }}>MXN</span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              marginTop: "22px",
              paddingTop: "20px",
              borderTop: "2px solid #e7eef7",
              fontSize: "34px",
              fontWeight: 700,
              color: "#16355b",
            }}
          >
            {safeConcept}
          </div>
        </div>

        {/* Bottom bar */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "22px", color: "#c9dcf5" }}>
          <span>{paid ? "Comprobante disponible al abrir el enlace" : "Abre el enlace para solicitar y autorizar tu pago con CoDi"}</span>
          <span style={{ fontWeight: 700, color: "#ffffff" }}>Paga desde tu banco</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}

