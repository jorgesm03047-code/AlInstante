import Link from "next/link";
import { SiteFooter } from "../site-footer";

export const metadata = {
  title: "Aviso de Privacidad",
  description:
    "Aviso de Privacidad Integral de ALInstante, prototipo demostrativo para Hackatón México, conforme a la LFPDPPP vigente y la SABG.",
};

export default function PrivacidadPage() {
  return (
    <main className="landing legal-page">
      <div className="wrap legal-shell">
        <Link href="/" className="back">
          ← Volver al inicio
        </Link>

        <header className="legal-header">
          <span className="auth-eyebrow">Prototipo Hackatón México · LFPDPPP vigente · Versión 1.0</span>
          <h1>Aviso de Privacidad Integral</h1>
          <p className="legal-meta">Última actualización: 9 de diciembre de 2026 · Estados Unidos Mexicanos</p>
        </header>

        <article className="sheet legal-body">
          <div className="notice">
            <strong>Aviso importante sobre el alcance de este proyecto:</strong> <strong>ALInstante</strong> es un{" "}
            <strong>prototipo funcional y proyecto demostrativo desarrollado para Hackatón México</strong>, sin
            operación comercial constituida todavía. Este Aviso de Privacidad Integral aplica a{" "}
            <strong>ambas instancias</strong> de la aplicación: (i) el <Link href="/demo">Modo Demostración (/demo)</Link>,
            que opera únicamente de forma local en tu navegador sin enviar datos a servidores, y (ii) la{" "}
            <strong>instancia técnica de pruebas</strong> (<code>/panel</code> y <code>/pagar/[token]</code>), conforme
            a la <strong>Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP)</strong>{" "}
            vigente en México.
          </div>

          <section>
            <h2>1. Responsable del Tratamiento y Principios</h2>
            <p>
              El equipo desarrollador del proyecto <strong>ALInstante</strong>, con operación demostrativa en los
              Estados Unidos Mexicanos, es responsable del tratamiento legítimo, controlado e informado de los datos
              personales recabados a través de esta aplicación web, observando los principios de licitud,
              consentimiento, información, calidad, finalidad, lealtad, proporcionalidad y responsabilidad previstos en
              la LFPDPPP.
            </p>
          </section>

          <section>
            <h2>2. Datos Personales Recabados (Minimización de Datos)</h2>
            <p>
              ALInstante aplica el principio de minimización y únicamente recaba los datos estrictamente indispensables
              para demostrar y operar el flujo de cobros:
            </p>
            <ul>
              <li>
                <strong>Usuarios Comercio (instancia técnica):</strong> correo electrónico de acceso, nombre comercial
                del negocio y, cuando se vincula una cuenta receptora, el identificador técnico de cuenta en Pey (
                <code>bankAccountId</code>).
              </li>
              <li>
                <strong>Clientes Pagadores (proporcionados por el Comercio):</strong> número de teléfono celular de 10
                dígitos asociado a CoDi®, importe en pesos mexicanos (MXN), concepto del cobro y referencia bancaria de
                confirmación devuelta por Pey.
              </li>
              <li>
                <strong>Datos técnicos de operación:</strong> identificadores de sesión autenticada, tokens de cobro,
                marcas de tiempo y eventos firmados de webhook necesarios para evitar cobros duplicados.
              </li>
              <li>
                <strong>Modo Demostración (/demo):</strong> cualquier dato ingresado en <code>/demo</code> permanece
                localmente en el navegador del usuario y <strong>no se transmite ni almacena</strong> en los servidores
                de ALInstante ni en servicios externos.
              </li>
              <li>
                <strong>Datos que NO recabamos:</strong> ALInstante <strong>no solicita, recaba ni almacena datos personales sensibles</strong>{" "}
                en términos de la LFPDPPP, ni contraseñas bancarias, NIPs, números de tarjeta, códigos CVV, tokens de
                banca móvil ni saldos. Además, la página pública <code>/pagar/[token]</code> nunca expone el número
                celular del cliente ni las claves del comercio.
              </li>
            </ul>
          </section>

          <section>
            <h2>3. Finalidades del Tratamiento (Primarias y Secundarias)</h2>
            <p>
              <strong>Finalidades primarias (estrictamente necesarias para la relación con el usuario):</strong>
            </p>
            <ul>
              <li>Crear, autenticar y administrar la sesión y el panel del Comercio.</li>
              <li>Generar enlaces y tarjetas visuales de cobro con importe y concepto.</li>
              <li>Transmitir a Pey la solicitud de cobro CoDi® y consultar su estado para reconciliación.</li>
              <li>Verificar criptográficamente las confirmaciones firmadas de pago y mostrar el comprobante.</li>
              <li>Gestionar cancelaciones válidas, prevenir solicitudes duplicadas y atender aclaraciones técnicas.</li>
            </ul>
            <p>
              <strong>Finalidades secundarias:</strong> ALInstante <strong>no trata tus datos personales</strong> para
              mercadotecnia, publicidad, prospección comercial, perfilamiento ni venta de bases de datos. Si en una
              etapa futura se incorporara alguna finalidad secundaria, se informará previamente y se habilitará un
              mecanismo sencillo para manifestar tu negativa antes del tratamiento.
            </p>
          </section>

          <section>
            <h2>4. Transferencias y Remisiones de Datos</h2>
            <p>
              Tus datos no se venden ni se comparten con fines comerciales. Únicamente se comunican los datos mínimos
              estrictamente necesarios para ejecutar el servicio solicitado (conforme a los supuestos de necesidad
              contractual y tecnológica previstos en la LFPDPPP):
            </p>
            <ul>
              <li>
                <strong>Pey y red bancaria CoDi® (Banco de México):</strong> importe, concepto, celular de 10 dígitos e
                identificador de cuenta receptora, exclusivamente cuando el Cliente Pagador solicita un cobro real.
              </li>
              <li>
                <strong>Supabase:</strong> servicio de autenticación y base de datos Postgres con cifrado y aislamiento
                por Row Level Security (RLS).
              </li>
              <li>
                <strong>Cloudflare:</strong> infraestructura de ejecución y red segura (HTTPS/TLS) para alojar la
                aplicación web.
              </li>
              <li>
                <strong>WhatsApp (sin acceso a tus conversaciones):</strong> el botón <em>Enviar por WhatsApp</em>{" "}
                únicamente abre un enlace saliente con el mensaje prellenado en tu dispositivo; ALInstante no lee tus
                chats, contactos ni historial de WhatsApp.
              </li>
            </ul>
          </section>

          <section>
            <h2>5. Conservación, Bloqueo, Supresión y Medidas de Seguridad</h2>
            <p>
              Los datos personales en la instancia técnica se conservan únicamente durante el tiempo necesario para
              cumplir las finalidades descritas, atender aclaraciones técnicas, mantener la trazabilidad de pagos y
              prevenir duplicados durante el periodo de demostración y evaluación del proyecto, tras lo cual podrán ser
              bloqueados y suprimidos de forma segura.
            </p>
            <p>
              ALInstante mantiene medidas de seguridad administrativas y técnicas proporcionales al riesgo: cifrado en
              tránsito (TLS/HTTPS con HSTS), cabeceras de seguridad (CSP, <code>X-Frame-Options: DENY</code>,{" "}
              <code>X-Content-Type-Options: nosniff</code>), políticas <code>no-store</code> en rutas privadas,
              aislamiento de tablas con RLS, separación estricta de credenciales en servidor y validación criptográfica
              de webhooks.
            </p>
          </section>

          <section>
            <h2>6. Derechos ARCO, Revocación del Consentimiento y Limitación de Uso</h2>
            <p>
              Como titular de tus datos personales, puedes ejercer en todo momento tus <strong>Derechos ARCO</strong>:
            </p>
            <ul>
              <li>
                <strong>Acceso:</strong> conocer qué datos personales tenemos sobre ti, su origen y las condiciones de su
                tratamiento.
              </li>
              <li>
                <strong>Rectificación:</strong> solicitar la corrección de datos inexactos, incompletos o
                desactualizados.
              </li>
              <li>
                <strong>Cancelación:</strong> pedir la eliminación de tus datos cuando consideres que no están siendo
                tratados conforme a la ley o hayan dejado de ser necesarios.
              </li>
              <li>
                <strong>Oposición:</strong> oponerte al tratamiento de tus datos personales por causa legítima.
              </li>
            </ul>
            <p>
              Asimismo, puedes <strong>revocar tu consentimiento</strong> o solicitar la limitación del uso o
              divulgación de tus datos. Ten en cuenta que revocar el consentimiento respecto de finalidades primarias
              implicará la imposibilidad de seguir utilizando el panel autenticado.
            </p>
            <p>
              <strong>Procedimiento y plazos legales:</strong> envía tu solicitud a través de los medios de contacto
              indicados en <Link href="/ayuda">Ayuda</Link>, señalando: (1) tu nombre y medio para recibir respuesta,
              (2) el correo electrónico o número celular vinculado a los registros, y (3) la descripción clara del
              derecho ARCO o revocación que solicitas. Conforme a la LFPDPPP, emitiremos respuesta en un plazo máximo de{" "}
              <strong>20 días hábiles</strong> contados desde la recepción (prorrogable una sola vez por causa
              justificada) y, de resultar procedente, la haremos efectiva dentro de los{" "}
              <strong>15 días hábiles</strong> siguientes.
            </p>
          </section>

          <section>
            <h2>7. Cookies, Almacenamiento Local y Tecnologías de Rastreo</h2>
            <ul>
              <li>
                <strong>Cookies técnicas esenciales:</strong> empleadas únicamente para gestionar la sesión autenticada
                del Comercio (cookies seguras de Supabase Auth).
              </li>
              <li>
                <strong>Almacenamiento local (<code>localStorage</code>):</strong> usado exclusivamente dentro del{" "}
                <Link href="/demo">Modo Demostración</Link> para aislar cobros simulados en tu propio dispositivo;
                puedes eliminarlo en cualquier momento con el botón <em>Reiniciar demo</em> o desde los ajustes de tu
                navegador.
              </li>
              <li>
                <strong>Sin rastreadores publicitarios:</strong> ALInstante no utiliza cookies de publicidad, píxeles de
                seguimiento ni analítica invasiva de terceros.
              </li>
            </ul>
          </section>

          <section>
            <h2>8. Menores de Edad y Responsabilidad sobre Datos de Terceros</h2>
            <p>
              ALInstante no está dirigido a menores de 18 años ni recaba deliberadamente datos de menores. El Comercio
              declara contar con la autorización del Cliente Pagador para capturar su número celular de 10 dígitos con
              el único propósito de enviarle la solicitud de pago CoDi® solicitada.
            </p>
          </section>

          <section>
            <h2>9. Autoridad Competente y Modificaciones al Aviso de Privacidad</h2>
            <p>
              Si consideras que tu derecho a la protección de datos personales ha sido vulnerado por alguna conducta u
              omisión, puedes acudir ante la{" "}
              <strong>Secretaría Anticorrupción y Buen Gobierno (SABG)</strong>, autoridad competente en materia de
              protección de datos personales en posesión de particulares en los Estados Unidos Mexicanos (en sustitución
              del extinto INAI).
            </p>
            <p>
              Cualquier modificación a este Aviso de Privacidad Integral se publicará en esta misma dirección electrónica
              indicando la fecha de última actualización y el número de versión vigente.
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
