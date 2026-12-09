import Link from "next/link";
import { SiteFooter } from "../site-footer";

export const metadata = { title: "Ayuda y requisitos" };

const questions = [
  { question: "¿Qué es CoDi?", answer: "Es la plataforma de Banco de México para hacer cobros y pagos mediante transferencias electrónicas. ALInstante utiliza la integración de Pey para enviar la solicitud CoDi y consultar su estado." },
  { question: "¿Mi cliente necesita una cuenta en ALInstante?", answer: "Puede abrir el enlace sin registrarse. Para pagar necesita una cuenta compatible con CoDi, habilitada en la app de su banco con el celular que usaste para el cobro." },
  { question: "¿Qué necesito para empezar a cobrar?", answer: "Registra tu comercio y vincula una cuenta receptora activa en Pey. Ya con la cuenta vinculada, podrás mandar solicitudes CoDi desde los enlaces que generes." },
  { question: "¿Qué hago si mi cliente no recibe la solicitud?", answer: "Pídele que revise las solicitudes CoDi pendientes dentro de la app de su banco. También confirma que el número del cobro coincide con el que tiene asociado a CoDi." },
];

export default function Help() {
  return <main className="landing help-page">
    <section className="faq" aria-labelledby="faq-title">
      <div className="wrap faq-inner">
        <div className="section-intro"><h1 id="faq-title">Antes de tu <em>primer cobro.</em></h1><p>Lo que tú y tu cliente necesitan para usar CoDi.</p></div>
        <div className="faq-list">
          {questions.map(({ question, answer }) => <details key={question}><summary>{question}<span className="faq-icon" aria-hidden="true" /></summary><p>{answer}</p></details>)}
        </div>
      </div>
    </section>

    <div className="wrap inner-actions">
      <Link className="button" href="/demo">Probar modo demo</Link>
      <Link className="button secondary" href="/como-funciona#demo">Ver recorrido</Link>
    </div>
    <SiteFooter />
  </main>;
}
