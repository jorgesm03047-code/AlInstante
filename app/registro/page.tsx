import Link from "next/link";

export const metadata = { title: "Registro de comercios" };

export default function Register() {
  return (
    <main className="center">
      <Link href="/" className="back">
        ← Volver al inicio
      </Link>
      <section className="sheet auth-sheet" aria-labelledby="registration-title">
        <div className="auth-eyebrow">Registro de comercios</div>
        <h1 id="registration-title">Próximamente</h1>
        <p className="auth-lead">
          Si eres parte del jurado, inicia sesión con las credenciales que se te proporcionaron.
        </p>
        <Link href="/login" className="button full">
          Iniciar sesión
        </Link>
      </section>
    </main>
  );
}
