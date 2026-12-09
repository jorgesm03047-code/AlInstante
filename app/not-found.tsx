import Link from "next/link";

export default function NotFound() {
  return <main className="center missing">
    <span className="error-code" aria-hidden="true">404</span>
    <h1>Este enlace no está disponible</h1>
    <p>Verifica la dirección. Si te enviaron un cobro, pide un enlace nuevo al comercio.</p>
    <Link className="button" href="/">Volver al inicio <span aria-hidden="true">→</span></Link>
  </main>;
}
