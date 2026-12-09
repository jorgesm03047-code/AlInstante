import Link from "next/link";
import Preview from "../preview";
import { HomeStory } from "../home-story";
import { Reveal } from "../ui/reveal";
import { SiteFooter } from "../site-footer";

export const metadata = { title: "Cómo funciona" };

const examples = [
  { name: "Comida para llevar", concept: "Dos comidas del día", value: "$180.00", note: "Envía el cobro antes de que pasen por su pedido." },
  { name: "Tiendas de barrio", concept: "Pedido de abarrotes", value: "$245.00", note: "Comparte el total por el mismo chat donde tomaste el pedido." },
  { name: "Servicios a domicilio", concept: "Ajuste de bicicleta", value: "$320.00", note: "Manda el enlace al terminar el trabajo y revisa si el pago llegó." },
];

export default function HowItWorks() {
  return <main className="landing guide-page">
    <section className="guide" id="como-funciona">
      <div className="wrap guide-inner">
        <Reveal className="section-intro" variant="rise">
          <h1>Del chat <em>a tu cuenta.</em></h1>
          <p>Prueba un cobro de ejemplo, desde el enlace de WhatsApp hasta la confirmación CoDi.</p>
        </Reveal>
        <Preview />
      </div>
    </section>

    <HomeStory />

    <section className="wrap use-cases" aria-labelledby="cases-title">
      <div className="section-intro">
        <h2 id="cases-title">Así se cobra <em>cada día.</em></h2>
        <p>De la comida que pasa a recoger tu cliente al trabajo que acabas de terminar a domicilio.</p>
      </div>
      <div className="case-grid">
        {examples.map(example => <article className="case-item" key={example.name}>
          <h3>{example.name}</h3>
          <p>{example.note}</p>
          <Reveal className="case-ticket"><span>{example.concept}</span><strong>{example.value}</strong></Reveal>
        </article>)}
      </div>
    </section>

    <div className="wrap inner-actions">
      <Link className="button" href="/registro">Crear cuenta</Link>
      <Link className="button secondary" href="/demo">Probar demo sin registro</Link>
      <Link className="button secondary" href="/ayuda">Consultar requisitos</Link>
    </div>
    <SiteFooter />
  </main>;
}
