import Link from "next/link";
import { redirect } from "next/navigation";
import { register, registerMerchant } from "../actions";
import { auth, merchant } from "../../lib/server";
import { Submit } from "../submit";

export const metadata = { title: "Registrar comercio" };

export default async function Register({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  const { estado } = await searchParams;
  const configured = Boolean(process.env.SUPABASE_URL);
  const user = configured ? (await (await auth()).auth.getUser()).data.user : null;
  if (user && await merchant()) redirect("/panel");

  return <main className="center auth">
    <Link href="/" className="back">← Volver al inicio</Link>
    <div className="auth-frame"><section className="sheet">
      <h1>{estado === "correo" && !user ? "Revisa tu correo" : "Registra tu comercio"}</h1>
      {estado === "correo" && !user ? <>
        <p>Abre el mensaje de confirmación que te enviamos. Luego inicia sesión para dar de alta tu comercio.</p>
        <Link className="button full" href="/login?next=registro">Iniciar sesión</Link>
      </> : <>
        <p>{user ? "Agrega el nombre que verá tu cliente al abrir el enlace." : "Crea tu acceso al panel de cobros de ALInstante."}</p>
        {estado === "error" && <p role="alert" className="notice danger">No pudimos terminar el registro. Revisa tus datos o inténtalo más tarde.</p>}
        {!configured ? <p className="notice">El registro está temporalmente fuera de servicio.</p> : user ?
          <form action={registerMerchant}>
            <label>Nombre del comercio<input name="name" required maxLength={80} autoComplete="organization" placeholder="Panadería San Juan" /></label>
            <Submit pending="Guardando…">Guardar mi comercio</Submit>
            <p className="form-hint">Para recibir pagos, tu comercio necesitará una cuenta de Pey vinculada.</p>
          </form> : <form action={register}>
            <label>Correo electrónico<input required type="email" name="email" autoComplete="email" placeholder="tu@negocio.mx" /></label>
            <label>Contraseña<input required type="password" name="password" minLength={8} maxLength={72} autoComplete="new-password" aria-describedby="password-hint" /></label>
            <p id="password-hint" className="form-hint">Usa al menos 8 caracteres.</p>
            <Submit pending="Creando cuenta…">Crear cuenta</Submit>
          </form>}
        {!user && <p className="auth-foot">¿Ya tienes cuenta? <Link href="/login?next=registro">Inicia sesión</Link> · <Link href="/demo">Probar demo sin registro</Link></p>}
      </>}
    </section>
      <aside className="auth-note"><strong>Tu primer cobro empieza aquí.</strong><p>Registra tu comercio y vincula una cuenta de Pey para recibir pagos CoDi.</p></aside>
    </div>
  </main>;
}
