"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main className="center missing">
    <h1>No se pudo cargar la página</h1>
    <p>Intenta abrirla de nuevo.</p>
    <div className="actions">
      <button className="button" type="button" onClick={reset}>Volver a intentar</button>
      <Link className="button secondary" href="/">Volver al inicio</Link>
    </div>
  </main>;
}
