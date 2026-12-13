import Link from "next/link";
import Preview from "../preview";
import { HomeStory } from "../home-story";
import { Reveal } from "../ui/reveal";
import { SiteFooter } from "../site-footer";

export const metadata = { title: "Cómo funciona" };

const steps = [
  {
    num: "01",
    title: "Crea el cobro en segundos",
    body: "Captura el importe en pesos mexicanos, el concepto y el celular CoDi® de tu cliente.",
  },
  {
    num: "02",
    title: "Comparte con tarjeta visual",
    body: "Envía el enlace por WhatsApp con su tarjeta cuadrada de ALInstante, monto y concepto.",
  },
  {
    num: "03",
    title: "Confirmación firmada",
    body: "Tu cliente autoriza en su banco y ambos reciben el comprobante verificado al instante.",
  },
];

const examples = [
  {
    name: "Restaurantes y pedidos",
    concept: "Cuenta Mesa 4",
    value: "$420.00",
    note: "Envía el cobro antes de que pasen por su pedido o directo a la mesa por WhatsApp.",
  },
  {
    name: "Tiendas de barrio",
    concept: "Pedido de abarrotes",
    value: "$245.00",
    note: "Comparte el total por el mismo chat donde tomaste el pedido sin mandar CLABEs.",
  },
  {
    name: "Servicios a domicilio",
    concept: "Ajuste de bicicleta",
    value: "$320.00",
    note: "Manda el enlace al terminar el trabajo y confirma al instante que el pago llegó.",
  },
];

export default function HowItWorks() {
  return (
    <main className="landing guide-page">
      <section className="guide" id="como-funciona">
        <div className="wrap guide-inner">
          <Reveal className="section-intro" variant="rise">
            <span className="home-category">Recorrido paso a paso</span>
            <h1>
              Del chat <em>a tu cuenta.</em>
            </h1>
            <p>Prueba un cobro de ejemplo, desde el enlace de WhatsApp hasta la confirmación CoDi.</p>
          </Reveal>
          <Preview />
        </div>
      </section>

      <section className="wrap steps-strip" aria-label="Tres pasos para cobrar">
        <Reveal variant="rise" className="steps-grid">
          {steps.map((step) => (
            <article className="step-card" key={step.num}>
              <span className="step-num">{step.num}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </article>
          ))}
        </Reveal>
      </section>

      <HomeStory />

      <section className="wrap use-cases" aria-labelledby="cases-title">
        <div className="section-intro">
          <h2 id="cases-title">
            Así se cobra <em>cada día.</em>
          </h2>
          <p>De la comida que pasa a recoger tu cliente al trabajo que acabas de terminar a domicilio.</p>
        </div>
        <div className="case-grid">
          {examples.map((example) => (
            <article className="case-item" key={example.name}>
              <h3>{example.name}</h3>
              <p>{example.note}</p>
              <Reveal className="case-ticket">
                <span>{example.concept}</span>
                <strong>{example.value}</strong>
              </Reveal>
            </article>
          ))}
        </div>
      </section>

      <section className="wrap home-cta-wrap" aria-labelledby="guide-cta-title">
        <Reveal variant="rise" className="home-cta">
          <div className="home-cta-copy">
            <span className="home-cta-eyebrow">Pruébalo ahora</span>
            <h2 id="guide-cta-title">
              Vive el flujo completo <em>sin registrarte.</em>
            </h2>
            <p>Crea cobros simulados, comparte tarjetas y prueba el comprobante en tiempo real.</p>
          </div>
          <div className="home-cta-actions">
            <Link className="button home-cta-primary" href="/demo">
              Probar demo sin registro
            </Link>
            <Link className="button home-cta-secondary" href="/registro">
              Crear mi cuenta
            </Link>
          </div>
        </Reveal>
      </section>

      <SiteFooter />
    </main>
  );
}
