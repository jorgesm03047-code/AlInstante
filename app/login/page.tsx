import Link from "next/link";
import { login } from "../actions";
import { Submit } from "../submit";

export const metadata = { title: "Iniciar sesión" };

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const { error, next } = await searchParams;
  const onboarding = next === "registro";
  return <main className="center auth">
    <Link href="/" className="back">← Volver al inicio</Link>
    <div className="auth-frame"><section className="sheet">
      <h1>Inicia sesión</h1>
      <p>{onboarding ? "Entra para terminar el registro de tu comercio." : "Entra al panel para crear y revisar tus cobros."}</p>
      {error && <p className="notice danger" role="alert">Revisa tu correo y contraseña. Si acabas de registrarte, confirma tu correo primero.</p>}
      {process.env.SUPABASE_URL ? <form action={login}>
        {onboarding && <input type="hidden" name="next" value="registro" />}
        <label>Correo electrónico<input required type="email" name="email" autoComplete="username" placeholder="tu@negocio.mx" /></label>
        <label>Contraseña<input required type="password" name="password" autoComplete="current-password" /></label>
        <Submit pending="Entrando…">Entrar</Submit>
      </form> : <p className="notice">El acceso al panel está temporalmente fuera de servicio.</p>}
      <p className="auth-foot">¿Primera vez aquí? <Link href="/registro">Registra tu comercio</Link></p>
      <p className="auth-foot">¿Solo quieres probar? <Link href="/demo">Entra al modo demo sin registro</Link></p>
    </section>
      <aside className="auth-note"><strong>Tus cobros, en un solo lugar.</strong><p>Envía enlaces por WhatsApp y consulta cuáles ya se pagaron.</p></aside>
    </div>
  </main>;
}
