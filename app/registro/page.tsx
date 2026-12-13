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
          <div className="auth-eyebrow">Registro</div>
          <h1>Registra tu comercio</h1>
          <p className="auth-lead">
            {user
              ? "Agrega el nombre que verá tu cliente al abrir el enlace."
              : "Crea tu cuenta y confirma tu correo para activar tu panel de cobros."}
          </p>
          {(estado === "error" || estado === "terminos" || estado === "configuracion") && (
            <p role="alert" className="notice danger">
              {estado === "terminos"
                ? "Debes aceptar los Términos y Condiciones y el Aviso de Privacidad para continuar."
                : estado === "configuracion"
                  ? "La confirmación de correo no está disponible. Contacta a soporte antes de continuar."
                  : "No pudimos terminar el registro. Revisa tus datos o intenta más tarde."}
            </p>
          )}
          {estado === "correo" && !user ? (
            <p role="status" className="notice">Revisa tu correo y abre el enlace de confirmación en este mismo navegador.</p>
          ) : !configured ? (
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
                  defaultValue={typeof user.user_metadata?.merchant_name === "string" ? user.user_metadata.merchant_name.slice(0, 80) : ""}
                  placeholder="Panadería San Juan"
                />
              </label>
              <Submit pending="Guardando…">Guardar mi comercio</Submit>
              <p className="form-hint">Para recibir pagos, tu comercio necesitará una cuenta de Pey vinculada.</p>
            </form>
          ) : (
            <form action={register} className="auth-form">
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
              <label className="legal-consent">
                <input type="checkbox" name="terms" required />
                <span>
                  He leído y acepto los{" "}
                  <Link href="/terminos" target="_blank" rel="noreferrer">
                    Términos y Condiciones
                  </Link>{" "}
                  y el{" "}
                  <Link href="/privacidad" target="_blank" rel="noreferrer">
                    Aviso de Privacidad
                  </Link>{" "}
                  (v1.0).
                </span>
              </label>
              <Submit pending="Creando cuenta…">Crear cuenta</Submit>
            </form>
          )}
          {!user && (
            <div className="auth-links">
              <p className="auth-foot">
                ¿Ya tienes cuenta? <Link href="/login">Inicia sesión</Link>
              </p>
              <div className="auth-demo-box">
                <span>¿Prefieres probar primero?</span>
                <Link href="/demo">Abrir modo demo →</Link>
              </div>
            </div>
          )}
        </section>

        <aside className="auth-note" aria-label="Cómo empezar">
          <span className="auth-badge">Tu cuenta</span>
          <strong>Tu primer cobro empieza aquí.</strong>
          <p>Confirma tu correo y configura tu comercio para empezar a cobrar por WhatsApp con CoDi.</p>
          <ul className="auth-trust-list">
            <li>Verificación de correo para proteger tu cuenta</li>
            <li>Panel listo para crear y organizar cobros</li>
            <li>Confirmación CoDi firmada con Pey</li>
          </ul>
        </aside>
      </div>
    </main>
  );
}
