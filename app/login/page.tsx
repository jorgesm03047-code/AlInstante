import Link from "next/link";
import { login } from "../actions";
import { Submit } from "../submit";
import { PasswordField } from "../ui/password-field";

export const metadata = { title: "Iniciar sesión" };

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const { error, next } = await searchParams;
  const onboarding = next === "registro";

  return (
    <main className="center auth">
      <Link href="/" className="back">
        ← Volver al inicio
      </Link>
      <div className="auth-frame">
        <section className="sheet auth-sheet">
          <div className="auth-eyebrow">Acceso para comercios</div>
          <h1>Inicia sesión</h1>
          <p className="auth-lead">
            {onboarding
              ? "Entra para terminar el registro de tu comercio."
              : "Entra al panel para crear cobros, organizarlos y confirmar pagos CoDi."}
          </p>
          {error && (
            <p className="notice danger" role="alert">
              Revisa tu correo y contraseña e intenta de nuevo.
            </p>
          )}
          {process.env.SUPABASE_URL ? (
            <form action={login} className="auth-form">
              {onboarding && <input type="hidden" name="next" value="registro" />}
              <label>
                Correo electrónico
                <input
                  required
                  type="email"
                  name="email"
                  autoComplete="username"
                  maxLength={254}
                  placeholder="tu@negocio.mx"
                />
              </label>
              <PasswordField autoComplete="current-password" maxLength={128} placeholder="Tu contraseña" />
              <Submit pending="Entrando…">Entrar al panel</Submit>
            </form>
          ) : (
            <p className="notice">El acceso al panel está temporalmente fuera de servicio.</p>
          )}
          <div className="auth-links">
            <p className="auth-foot">
              ¿Primera vez aquí? <Link href="/registro">Registra tu comercio</Link>
            </p>
            <div className="auth-demo-box">
              <span>¿Solo quieres probar sin registrarte?</span>
              <Link href="/demo">Abrir modo demo →</Link>
            </div>
            <p className="legal-footnote">
              Al usar ALInstante aceptas nuestros <Link href="/terminos">Términos y Condiciones</Link> y el{" "}
              <Link href="/privacidad">Aviso de Privacidad</Link>.
            </p>
          </div>
        </section>

        <aside className="auth-note" aria-label="Beneficios del panel">
          <span className="auth-badge">CoDi · Pey · Conexión cifrada</span>
          <strong>Tus cobros, en un solo lugar.</strong>
          <p>Envía enlaces por WhatsApp, filtra tus pagos y recibe confirmación firmada al instante.</p>
          <div className="auth-preview-card" aria-hidden="true">
            <div className="auth-preview-top">
              <span>Fonda Lupita</span>
              <span className="auth-preview-pill">Pagado</span>
            </div>
            <div className="auth-preview-amount">$185.00 <small>MXN</small></div>
            <div className="auth-preview-meta">Confirmación CoDi verificada</div>
          </div>
          <ul className="auth-trust-list">
            <li>Enlace listo en segundos para WhatsApp</li>
            <li>Sin capturas de pantalla ni cobros duplicados</li>
            <li>Control de pendientes, pagados y cancelados</li>
          </ul>
        </aside>
      </div>
    </main>
  );
}
