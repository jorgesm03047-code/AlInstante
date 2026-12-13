import Link from "next/link";
import { Reveal } from "../ui/reveal";
import { SiteFooter } from "../site-footer";

export const metadata = { title: "Ayuda y requisitos" };

const questions = [
  {
    question: "¿Qué es CoDi?",
    answer:
      "Es la plataforma de Banco de México para hacer cobros y pagos mediante transferencias electrónicas SPEI® sin comisión. ALInstante utiliza la integración de Pey para enviar la solicitud CoDi y consultar su estado.",
  },
  {
    question: "¿Mi cliente necesita una cuenta en ALInstante?",
    answer:
      "No. Puede abrir el enlace sin registrarse ni descargar ninguna app adicional. Solo necesita una cuenta bancaria compatible con CoDi habilitada en la app de su banco con el celular que usaste para el cobro.",
  },
  {
    question: "¿Qué necesito para empezar a cobrar?",
    answer:
      "Registra tu comercio en menos de un minuto y vincula una cuenta receptora activa en Pey. Ya con la cuenta vinculada, podrás mandar solicitudes CoDi reales desde los enlaces que generes.",
  },
  {
    question: "¿Qué hago si mi cliente no recibe la solicitud?",
    answer:
      "Pídele que revise el apartado de mensajes o solicitudes CoDi pendientes dentro de la app de su banco. También confirma que el número de 10 dígitos coincide con el que tiene asociado a CoDi.",
  },
  {
    question: "¿Puedo cancelar un cobro si me equivoqué?",
    answer:
      "Sí. Desde Ver detalle en tu panel puedes cancelar cualquier cobro que todavía no haya sido pagado ni tenga una solicitud bancaria en curso. Al cancelarse, el enlace deja de aceptar pagos de inmediato.",
  },
  {
    question: "¿Qué pasa si falla el internet mientras se envía el cobro?",
    answer:
      "ALInstante protege contra cobros duplicados: si la respuesta de red queda incierta, el intento permanece bloqueado hasta confirmar el estado real con Pey y tu banco antes de permitir un nuevo envío.",
  },
];

export default function Help() {
  return (
    <main className="landing help-page">
      <section className="faq" aria-labelledby="faq-title">
        <div className="wrap faq-inner">
          <div className="section-intro">
            <span className="home-category">Centro de ayuda · CoDi®</span>
            <h1 id="faq-title">
              Antes de tu <em>primer cobro.</em>
            </h1>
            <p>Lo que tú y tu cliente necesitan para cobrar y pagar sin fricción.</p>
          </div>
          <div className="faq-list">
            {questions.map(({ question, answer }) => (
              <details key={question}>
                <summary>
                  {question}
                  <span className="faq-icon" aria-hidden="true" />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap requirements-wrap" aria-label="Requisitos rápidos">
        <Reveal variant="rise" className="requirements-grid">
          <article className="req-card">
            <span className="req-tag">Para tu negocio</span>
            <h2>Listo en minutos</h2>
            <ul>
              <li>Cuenta registrada en ALInstante (sin códigos de confirmación)</li>
              <li>Cuenta bancaria receptora vinculada y activa en Pey</li>
              <li>WhatsApp en tu celular o computadora para enviar enlaces</li>
            </ul>
          </article>
          <article className="req-card">
            <span className="req-tag">Para tu cliente</span>
            <h2>Cero registros extra</h2>
            <ul>
              <li>App bancaria compatible con CoDi® en México</li>
              <li>Número celular de 10 dígitos asociado a su cuenta CoDi®</li>
              <li>Un toque para abrir el enlace y autorizar en su banco</li>
            </ul>
          </article>
        </Reveal>
      </section>

      <section className="wrap home-cta-wrap" aria-labelledby="help-cta-title">
        <Reveal variant="rise" className="home-cta">
          <div className="home-cta-copy">
            <span className="home-cta-eyebrow">Transparencia y pruebas</span>
            <h2 id="help-cta-title">
              ¿Listo para verlo <em>en acción?</em>
            </h2>
            <p>Explora el modo demostración sin registro o consulta nuestro marco legal y de privacidad.</p>
          </div>
          <div className="home-cta-actions">
            <Link className="button home-cta-primary" href="/demo">
              Probar modo demo
            </Link>
            <Link className="button home-cta-secondary" href="/terminos">
              Términos y privacidad
            </Link>
          </div>
        </Reveal>
      </section>

      <SiteFooter />
    </main>
  );
}
