import Link from "next/link";
import { redirect } from "next/navigation";
import TechnologyStrip from "./technology-strip";
import { SiteFooter } from "./site-footer";
import { Reveal } from "./ui/reveal";
import { PaymentMotion } from "./payment-motion";
import { HomePhoto } from "./home-photo";

export default async function Home({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if ((await searchParams).error) redirect("/login?error=1");

  return <main className="landing landing-home">
    <section className="hero wrap" aria-labelledby="home-title">
      <Reveal variant="text" className="hero-copy">
        <span className="home-category">Cobros CoDi por WhatsApp</span>
        <h1 id="home-title">Cobra desde tu celular. <em>Así de fácil.</em></h1>
        <p>Envía por WhatsApp, cobra con CoDi y confirma el pago.</p>
        <div className="actions">
          <Link className="button home-primary" href="/registro">Abrir mi cuenta</Link>
          <Link className="home-secondary" href="/como-funciona">Cómo funciona</Link>
        </div>
      </Reveal>
      <Reveal variant="settle" delay={80}><HomePhoto /></Reveal>
    </section>

    <TechnologyStrip />
    <section className="wrap home-ease" aria-label="Cómo te facilita el cobro">
      <Reveal variant="text"><article><h2>Fácil de enviar.</h2><p>Comparte el enlace en el chat donde ya atiendes.</p></article></Reveal>
      <Reveal variant="text" delay={65}><article><h2>Sencillo de pagar.</h2><p>Tu cliente revisa el importe y autoriza en su banco.</p></article></Reveal>
      <Reveal variant="text" delay={120}><article><h2>Al instante.</h2><p>Consulta la confirmación cuando el pago se completa.</p></article></Reveal>
    </section>
    <section className="wrap home-summary" aria-labelledby="summary-title">
      <Reveal variant="text"><h2 id="summary-title">Del pedido <em>al pago.</em></h2><p className="summary-description">El mismo enlace acompaña cada paso de la compra.</p></Reveal>
      <PaymentMotion />
    </section>

    <section className="wrap home-links" id="como-funciona" aria-label="Conoce ALInstante">
      <Reveal variant="text"><article>
        <h2>Cómo funciona</h2>
        <p>Recorre un cobro desde que lo envías hasta que aparece como pagado.</p>
        <Link href="/como-funciona#demo">Ver ejemplo <span aria-hidden="true">→</span></Link>
      </article></Reveal>
      <Reveal variant="text"><article>
        <h2>Ayuda y requisitos</h2>
        <p>Consulta qué necesitan tu negocio y tus clientes para pagar con CoDi.</p>
        <Link href="/ayuda">Consultar ayuda <span aria-hidden="true">→</span></Link>
      </article></Reveal>
    </section>
    <SiteFooter />
  </main>;
}
