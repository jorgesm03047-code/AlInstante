import Link from "next/link";
import { SiteFooter } from "../site-footer";

export const metadata = {
  title: "Aviso de Privacidad",
  description:
    "Aviso de Privacidad Integral de ALInstante conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP).",
};

export default function PrivacidadPage() {
  return (
    <main className="landing legal-page">
      <div className="wrap legal-shell">
        <Link href="/" className="back">
          ← Volver al inicio
        </Link>

        <header className="legal-header">
          <span className="auth-eyebrow">LFPDPPP vigente · Versión 1.0</span>
          <h1>Aviso de Privacidad Integral</h1>
          <p className="legal-meta">Última actualización: 9 de diciembre de 2026 · Estados Unidos Mexicanos</p>
        </header>

        <article className="sheet legal-body">
          <p className="notice">
            En cumplimiento de la{" "}
            <strong>Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP)</strong>{" "}
            vigente en México, ponemos a tu disposición este Aviso de Privacidad Integral previo al tratamiento de tus
            datos personales.
          </p>

          <section>
            <h2>1. Identidad y Domicilio del Responsable</h2>
            <p>
              <strong>ALInstante</strong> (<em>completar Razón Social y domicilio fiscal definitivo antes de operación comercial masiva</em>),
              con operación en los Estados Unidos Mexicanos, es responsable del tratamiento y protección de los datos
              personales recabados a través de esta aplicación web.
            </p>
          </section>

          <section>
            <h2>2. Datos Personales que Recabamos</h2>
            <ul>
              <li>
                <strong>De comercios registrados:</strong> correo electrónico de acceso, nombre comercial del negocio e
                identificador técnico de cuenta receptora en Pey (<code>bankAccountId</code>).
              </li>
              <li>
                <strong>De clientes pagadores (vía el comercio):</strong> número de teléfono celular a 10 dígitos
                asociado a CoDi®, importe del cobro, concepto y referencia bancaria de confirmación.
              </li>
              <li>
                <strong>Datos que NO recabamos:</strong> ALInstante <strong>no solicita ni almacena</strong> datos
                personales sensibles, contraseñas bancarias, números de tarjeta, NIPs, tokens bancarios ni saldos de
                cuenta. La página pública de pago nunca expone el número celular del cliente ni las credenciales del
                comercio.
              </li>
            </ul>
          </section>

          <section>
            <h2>3. Finalidades del Tratamiento</h2>
            <p>
              <strong>Finalidades primarias (necesarias para el servicio):</strong>
            </p>
            <ul>
              <li>Crear y administrar la cuenta del comercio y su panel de cobros.</li>
              <li>Generar enlaces de pago y enviar la solicitud de cobro CoDi® a través de Pey.</li>
              <li>Recibir, verificar criptográficamente y mostrar la confirmación o estado del pago a ambas partes.</li>
              <li>Prevenir cobros duplicados, gestionar cancelaciones y atender aclaraciones técnicas.</li>
            </ul>
            <p>
              <strong>Finalidades secundarias:</strong> ALInstante <strong>no utiliza</strong> tus datos personales para
              mercadotecnia, publicidad de terceros ni venta de bases de datos. Si en el futuro se incorporara alguna
              finalidad secundaria, se solicitará tu consentimiento previo y tendrás un mecanismo inmediato para
              negarte.
            </p>
          </section>

          <section>
            <h2>4. Transferencias de Datos Personales</h2>
            <p>
              Para cumplir las finalidades primarias estrictamente necesarias para la operación del cobro (art. 37 de la
              LFPDPPP), los datos mínimos de la transacción se comunican únicamente a:
            </p>
            <ul>
              <li>
                <strong>Pey / infraestructura bancaria CoDi® (Banxico):</strong> importe, concepto, celular de 10
                dígitos e identificador de cuenta receptora para emitir y confirmar la solicitud CoDi®.
              </li>
              <li>
                <strong>Proveedores de infraestructura tecnológica (Supabase y Cloudflare):</strong> alojamiento seguro,
                autenticación y base de datos bajo controles de acceso y cifrado.
              </li>
            </ul>
          </section>

          <section>
            <h2>5. Derechos ARCO y Revocación del Consentimiento</h2>
            <p>
              Como titular de tus datos personales, tienes derecho a ejercer en cualquier momento tus{" "}
              <strong>Derechos ARCO</strong>:
            </p>
            <ul>
              <li>
                <strong>Acceso:</strong> conocer qué datos personales conservamos sobre ti y cómo los tratamos.
              </li>
              <li>
                <strong>Rectificación:</strong> solicitar la corrección de datos inexactos o desactualizados.
              </li>
              <li>
                <strong>Cancelación:</strong> pedir la eliminación de tus datos cuando no sean necesarios para las
                finalidades autorizadas o obligaciones legales aplicables.
              </li>
              <li>
                <strong>Oposición:</strong> oponerte al tratamiento de tus datos por causa legítima.
              </li>
            </ul>
            <p>
              Para ejercer tus Derechos ARCO o revocar tu consentimiento, envía tu solicitud indicando tu nombre, correo
              o celular asociado y la descripción clara del derecho que deseas ejercer a través del canal de contacto
              publicado en <Link href="/ayuda">Ayuda</Link>. Conforme a la LFPDPPP, comunicaremos la respuesta en un
              plazo máximo de <strong>20 días hábiles</strong> y, de resultar procedente, la haremos efectiva dentro de
              los <strong>15 días hábiles</strong> siguientes.
            </p>
          </section>

          <section>
            <h2>6. Cookies y Almacenamiento Local</h2>
            <p>
              ALInstante utiliza únicamente <strong>cookies técnicas estrictamente necesarias</strong> para mantener la
              sesión autenticada del comercio, así como almacenamiento local (<code>localStorage</code>) exclusivamente
              dentro del <Link href="/demo">Modo demostración</Link> para aislar tus pruebas simuladas. No empleamos
              cookies publicitarias ni rastreadores de terceros.
            </p>
          </section>

          <section>
            <h2>7. Autoridad Competente y Cambios al Aviso</h2>
            <p>
              Si consideras que tu derecho a la protección de datos personales ha sido vulnerado, puedes acudir ante la{" "}
              <strong>Secretaría Anticorrupción y Buen Gobierno (SABG)</strong>, autoridad competente en materia de
              protección de datos personales en los Estados Unidos Mexicanos.
            </p>
            <p>
              Cualquier actualización a este Aviso de Privacidad será publicada en esta misma página indicando la fecha
              de la última modificación.
            </p>
          </section>

          <div className="legal-actions">
            <Link className="button" href="/terminos">
              Ver Términos y Condiciones
            </Link>
            <Link className="button secondary" href="/registro">
              Ir al registro
            </Link>
          </div>
        </article>
      </div>
      <SiteFooter />
    </main>
  );
}
