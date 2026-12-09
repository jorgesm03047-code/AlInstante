import Link from "next/link";
import { redirect } from "next/navigation";
import { register, registerMerchant } from "../actions";
import { auth, merchant } from "../../lib/server";
import { Submit } from "../submit";
import { PasswordField } from "../ui/password-field";

export const metadata = { title: "Registrar comercio" };

export default async function Register({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  const { estado } = await searchParams;
  const configured = Boolean(process.env.SUPABASE_URL);
  const user = configured ? (await (await auth()).auth.getUser()).data.user : null;
  if (user && (await merchant())) redirect("/panel");

  return (
    <main className="center auth">
      <Link href="/" className="back">
        ← Volver al inicio
      </Link>
      <div className="auth-frame">
        <section className="sheet auth-sheet">
          <div className="auth-eyebrow">{user ? "Paso 2 de 2" : "Alta de comercio"}</div>
          <h1>{estado === "correo" && !user ? "Revisa tu correo" : "Registra tu comercio"}</h1>
          {estado === "correo" && !user ? (
            <>
              <p className="auth-lead">
                Abre el mensaje de confirmación que te enviamos. Luego inicia sesión para dar de alta tu comercio.
              </p>
              <Link className="button full" href="/login?next=registro">
                Iniciar sesión
              </Link>
            </>
          ) : (
            <>
              <p className="auth-lead">
                {user
                  ? "Agrega el nombre que verá tu cliente al abrir el enlace."
                  : "Crea tu acceso al panel de cobros de ALInstante."}
              </p>
              {estado === "error" && (
                <p role="alert" className="notice danger">
                  No pudimos terminar el registro. Revisa tus datos o inténtalo más tarde.
                </p>
              )}
              {!configured ? (
                <p className="notice">El registro está temporalmente fuera de servicio.</p>
              ) : user ? (
                <form action={registerMerchant} className="auth-form">
                  <label>
                    Nombre del comercio
                    <input
                      name="name"
                      required
                      maxLength={80}
                      autoComplete="organization"
                      placeholder="Panadería San Juan"
                    />
                  </label>
                  <Submit pending="Guardando…">Guardar mi comercio</Submit>
                  <p className="form-hint">Para recibir pagos, tu comercio necesitará una cuenta de Pey vinculada.</p>
                </form>
              ) : (
                <form action={register} className="auth-form">
                  <label>
                    Correo electrónico
                    <input
                      required
                      type="email"
                      name="email"
                      autoComplete="email"
                      maxLength={254}
                      placeholder="tu@negocio.mx"
                    />
                  </label>
                  <PasswordField
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={72}
                    ariaDescribedBy="password-hint"
                    placeholder="Mínimo 8 caracteres"
                  />
                  <p id="password-hint" className="form-hint">
                    Usa al menos 8 caracteres.
                  </p>
                  <Submit pending="Creando cuenta…">Crear cuenta</Submit>
                </form>
              )}
              {!user && (
                <div className="auth-links">
                  <p className="auth-foot">
                    ¿Ya tienes cuenta? <Link href="/login?next=registro">Inicia sesión</Link>
                  </p>
                  <div className="auth-demo-box">
                    <span>¿Prefieres probar primero?</span>
                    <Link href="/demo">Abrir modo demo →</Link>
                  </div>
                </div>
              )}
            </>
          )}
        </section>

        <aside className="auth-note" aria-label="Cómo empezar">
          <span className="auth-badge">Alta en 2 pasos</span>
          <strong>Tu primer cobro empieza aquí.</strong>
          <p>Registra tu comercio y vincula tu cuenta de Pey para cobrar por WhatsApp con CoDi.</p>
          <ul className="auth-trust-list">
            <li>1. Crea tu acceso y confirma tu correo</li>
            <li>2. Registra el nombre de tu negocio</li>
            <li>3. Crea enlaces y recibe confirmación real</li>
          </ul>
        </aside>
      </div>
    </main>
  );
}
