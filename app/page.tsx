import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteFooter } from "./site-footer";
import { Reveal } from "./ui/reveal";
import { PaymentMotion } from "./payment-motion";
import { HomePhoto } from "./home-photo";

export default async function Home({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if ((await searchParams).error) redirect("/login?error=1");

  return (
    <main className="landing landing-home">
      <section className="hero wrap" aria-labelledby="home-title">
        <Reveal variant="text" className="hero-copy">
          <span className="home-category">Cobros CoDi por WhatsApp</span>
          <h1 id="home-title">
            Cobra desde tu celular. <em>Así de fácil.</em>
          </h1>
          <p>Envía por WhatsApp, cobra con CoDi y confirma el pago.</p>
          <div className="actions">
            <Link className="button home-primary" href="/registro">
              Abrir mi cuenta
            </Link>
            <Link className="home-secondary" href="/como-funciona">
              Cómo funciona <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Reveal>
        <Reveal variant="settle" delay={80}>
          <HomePhoto />
        </Reveal>
      </section>

      <section className="wrap integration-note" aria-label="Integración de pagos">
        <p>
          <strong>ALInstante es un proyecto independiente desarrollado para Hackatón México.</strong>{" "}
          Usa la API de pey para enviar solicitudes de pago con CoDi.
        </p>
      </section>

      <section className="wrap home-ease" aria-label="Cómo te facilita el cobro">
        <Reveal variant="text">
          <article>
            <h2>Fácil de enviar.</h2>
            <p>Comparte el enlace en el chat donde ya atiendes.</p>
          </article>
        </Reveal>
        <Reveal variant="text" delay={65}>
          <article>
            <h2>Sencillo de pagar.</h2>
            <p>Tu cliente revisa el importe y autoriza en su banco.</p>
          </article>
        </Reveal>
        <Reveal variant="text" delay={120}>
          <article>
            <h2>Al instante.</h2>
            <p>Consulta la confirmación cuando el pago se completa.</p>
          </article>
        </Reveal>
      </section>

      <section className="wrap home-metrics" aria-label="Ventajas clave de cobrar con CoDi">
        <Reveal variant="rise" className="home-metrics-grid">
          <div className="metric-item">
            <strong>$0</strong>
            <span>Comisión por transferencia CoDi®</span>
          </div>
          <div className="metric-item">
            <strong>24/7</strong>
            <span>Liquidación directa vía SPEI®</span>
          </div>
          <div className="metric-item">
            <strong>0</strong>
            <span>Capturas de pantalla por revisar</span>
          </div>
          <div className="metric-item">
            <strong>Sin registro</strong>
            <span>Tu cliente autoriza en su app bancaria</span>
          </div>
        </Reveal>
      </section>

      <section className="wrap home-summary" aria-labelledby="summary-title">
        <Reveal variant="text">
          <h2 id="summary-title">
            Del pedido <em>al pago.</em>
          </h2>
          <p className="summary-description">
            Cada enlace genera su tarjeta visual para WhatsApp y acompaña el pago hasta confirmarse.
          </p>
        </Reveal>
        <div className="home-showcase-grid">
          <PaymentMotion />
          <Reveal variant="settle" delay={90} className="home-wsp-stage">
            <div className="home-wsp-bubble" aria-label="Vista previa de cómo llega el cobro por WhatsApp">
              <div className="home-wsp-card-wrap">
                <img
                  src="/api/tarjeta?m=Mesa%20Norte&a=%24420.00&c=Cuenta%20Mesa%204"
                  alt="Tarjeta visual de cobro ALInstante por $420.00 MXN"
                  width="320"
                  height="320"
                  loading="lazy"
                />
              </div>
              <p className="home-wsp-text">
                Tu cobro de <strong>Mesa Norte</strong> por <strong>$420.00 MXN</strong> (Cuenta Mesa 4). Paga con CoDi:
              </p>
              <span className="home-wsp-link">alinstante.mx/pagar/mesa-4</span>
              <span className="home-wsp-time">13:20 ✓✓</span>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="wrap home-links" id="como-funciona" aria-label="Conoce ALInstante">
        <Reveal variant="text">
          <article>
            <h2>Cómo funciona</h2>
            <p>Recorre un cobro desde que lo envías hasta que aparece como pagado.</p>
            <Link href="/como-funciona#recorrido">
              Ver ejemplo <span aria-hidden="true">→</span>
            </Link>
          </article>
        </Reveal>
        <Reveal variant="text">
          <article>
            <h2>Ayuda y requisitos</h2>
            <p>Consulta qué necesitan tu negocio y tus clientes para pagar con CoDi.</p>
            <Link href="/ayuda">
              Consultar ayuda <span aria-hidden="true">→</span>
            </Link>
          </article>
        </Reveal>
      </section>

      <section className="wrap home-cta-wrap" aria-labelledby="cta-title">
        <Reveal variant="rise" className="home-cta">
          <div className="home-cta-copy">
            <span className="home-cta-eyebrow">Sin terminal · Sin comisiones</span>
            <h2 id="cta-title">
              Empieza a cobrar <em>al instante.</em>
            </h2>
            <p>Entra a tu panel para crear cobros y compartirlos por WhatsApp.</p>
          </div>
          <div className="home-cta-actions">
            <Link className="button home-cta-primary" href="/login">
              Entrar al panel
            </Link>
            <Link className="button home-cta-secondary" href="/registro">
              Abrir mi cuenta
            </Link>
          </div>
        </Reveal>
      </section>

      <SiteFooter />
    </main>
  );
}
