import Link from "next/link";
import { SiteFooter } from "../site-footer";

export const metadata = {
  title: "Términos y Condiciones",
  description:
    "Términos y Condiciones de uso de ALInstante conforme a la legislación mexicana aplicable en comercio electrónico y pagos CoDi.",
};

export default function TerminosPage() {
  return (
    <main className="landing legal-page">
      <div className="wrap legal-shell">
        <Link href="/" className="back">
          ← Volver al inicio
        </Link>

        <header className="legal-header">
          <span className="auth-eyebrow">Marco normativo mexicano · Versión 1.0</span>
          <h1>Términos y Condiciones de Uso</h1>
          <p className="legal-meta">Última actualización: 9 de diciembre de 2026 · Vigentes en los Estados Unidos Mexicanos</p>
        </header>

        <article className="sheet legal-body">
          <p className="notice">
            Al registrarte como comercio o solicitar un cobro en <strong>ALInstante</strong>, manifiestas tu
            consentimiento expreso a estos Términos y Condiciones y al{" "}
            <Link href="/privacidad">Aviso de Privacidad Integral</Link>, en términos de los artículos 80, 89 y 93 del
            Código de Comercio y del artículo 76 Bis de la Ley Federal de Protección al Consumidor (LFPC).
          </p>

          <section>
            <h2>1. Identidad del Responsable y Datos de Contacto</h2>
            <p>
              En cumplimiento de la <strong>NMX-COE-001-SCFI-2018</strong> (Norma Mexicana de Comercio Electrónico) y el
              artículo 76 Bis de la <strong>LFPC</strong>, se ponen a disposición los datos de identificación de la
              plataforma:
            </p>
            <ul>
              <li>
                <strong>Plataforma:</strong> ALInstante (aplicación web para generación y seguimiento de enlaces de
                cobro CoDi®).
              </li>
              <li>
                <strong>Titular / Responsable:</strong> Equipo ALInstante (<em>completar Razón Social y RFC antes de operación comercial masiva</em>).
              </li>
              <li>
                <strong>Domicilio de referencia:</strong> Estados Unidos Mexicanos (<em>completar domicilio fiscal definitivo</em>).
              </li>
              <li>
                <strong>Canal de atención y aclaraciones:</strong> sección <Link href="/ayuda">Ayuda</Link> y correo de
                soporte configurado por el titular.
              </li>
            </ul>
          </section>

          <section>
            <h2>2. Naturaleza del Servicio y Deslinde Financiero (Banxico CoDi® y LRITF)</h2>
            <p>
              <strong>ALInstante actúa exclusivamente como un intermediario tecnológico de software</strong> que permite
              a comercios crear enlaces de cobro, compartirlos por WhatsApp y consultar el estado de confirmación de la
              solicitud.
            </p>
            <ul>
              <li>
                ALInstante <strong>no es una institución de banca múltiple</strong>, no es una Institución de Tecnología
                Financiera (IFPE o IFC) regulada bajo la Ley para Regular las Instituciones de Tecnología Financiera
                (<strong>LRITF</strong>), ni realiza captación de recursos del público o custodia de fondos.
              </li>
              <li>
                El envío de solicitudes CoDi® y la liquidación de fondos se realizan directamente cuenta a cuenta
                mediante la infraestructura de <strong>CoDi® / SPEI®</strong> operada por el{" "}
                <strong>Banco de México</strong>, las instituciones financieras participantes y la plataforma
                tecnológica de <strong>Pey</strong>.
              </li>
              <li>
                Para recibir pagos reales, el comercio debe contar con una cuenta bancaria receptora válida y con estado{" "}
                <code>ACTIVE</code> ante Banxico/Pey.
              </li>
            </ul>
          </section>

          <section>
            <h2>3. Consentimiento Electrónico y Conservación de Mensajes de Datos (NOM-151-SCFI-2016)</h2>
            <p>
              La aceptación de estos Términos mediante casilla de verificación no premarcada, así como la creación de
              cobros y la confirmación de pagos firmados criptográficamente, constituyen{" "}
              <strong>mensajes de datos</strong> con plena validez jurídica conforme al Código de Comercio.
            </p>
            <p>
              ALInstante conserva de forma íntegra las referencias de pago, identificadores de transacción y eventos de
              webhook firmados. Cuando se requiera fecha cierta o conservación certificada ante terceros o autoridades,
              los registros podrán respaldarse mediante constancias conformes a la{" "}
              <strong>NOM-151-SCFI-2016</strong>.
            </p>
          </section>

          <section>
            <h2>4. Transparencia de Importes y Responsabilidad del Comercio (LFPC y NMX-COE-001-SCFI-2018)</h2>
            <ul>
              <li>
                Todos los importes se muestran de forma clara y previa en <strong>pesos mexicanos (MXN)</strong> antes
                de solicitar cualquier pago, sin cargos ocultos ni casillas premarcadas.
              </li>
              <li>
                El comercio es el único responsable de la veracidad del concepto y monto cobrado, la entrega de los
                bienes o prestación de los servicios, la emisión de comprobantes fiscales digitales (CFDI), garantías,
                cambios y devoluciones frente a sus clientes.
              </li>
              <li>
                El cliente conserva en todo momento su derecho a verificar el monto, el comercio y el concepto en su
                aplicación bancaria antes de autorizar la transferencia CoDi®.
              </li>
            </ul>
          </section>

          <section>
            <h2>5. Vigencia de Solicitudes, Cancelaciones y Prevención de Duplicados</h2>
            <ul>
              <li>
                Cada solicitud CoDi® enviada al celular del cliente tiene una vigencia limitada (6 minutos más margen de
                confirmación bancaria). Si vence sin autorizarse, el cliente puede generar un nuevo intento desde el
                mismo enlace.
              </li>
              <li>
                El comercio puede <strong>cancelar</strong> un cobro desde su panel únicamente cuando el cobro no haya
                sido pagado y no exista una solicitud bancaria activa en curso.
              </li>
              <li>
                Ante cortes de conexión o respuestas inciertas de red, la plataforma bloquea temporalmente nuevos envíos
                para <strong>prevenir cobros duplicados</strong> y reconcilia el estado real con Pey antes de liberar un
                reintento.
              </li>
            </ul>
          </section>

          <section>
            <h2>6. Modo Demostración (/demo)</h2>
            <p>
              La sección <Link href="/demo">Modo demostración</Link> opera exclusivamente con datos simulados guardados
              en el navegador del usuario. No contacta a Pey, a Banxico ni a institución financiera alguna, y ningún
              comprobante generado en modo demo representa una transferencia real de dinero.
            </p>
          </section>

          <section>
            <h2>7. Seguridad de la Información y Propiedad Intelectual</h2>
            <p>
              Conforme al artículo 76 Bis fracción II de la LFPC, ALInstante implementa medidas técnicas de seguridad
              que incluyen cifrado en tránsito (HTTPS/TLS con HSTS), cabeceras de seguridad (CSP, X-Frame-Options,
              X-Content-Type-Options), aislamiento de datos por comercio (RLS en base de datos), validación de firmas
              criptográficas en webhooks (Standard Webhooks) y protección contra exposición de credenciales bancarias en
              el navegador.
            </p>
            <p>
              Las marcas <strong>CoDi®</strong>, <strong>SPEI®</strong>, <strong>Banco de México</strong>,{" "}
              <strong>Pey</strong> y <strong>WhatsApp</strong> pertenecen a sus respectivos titulares y se mencionan
              únicamente con fines informativos sobre interoperabilidad tecnológica.
            </p>
          </section>

          <section>
            <h2>8. Quejas, PROFECO, Modificaciones y Jurisdicción</h2>
            <p>
              Para dudas o aclaraciones sobre el funcionamiento de la plataforma, el usuario puede acudir a{" "}
              <Link href="/ayuda">Ayuda</Link>. Las controversias derivadas de la compraventa de productos o servicios
              deberán atenderse directamente con el comercio emisor del cobro, quedando a salvo los derechos del
              consumidor ante la <strong>Procuraduría Federal del Consumidor (PROFECO)</strong>.
            </p>
            <p>
              ALInstante podrá actualizar estos Términos publicando la nueva versión con fecha de vigencia en esta misma
              ruta. Para su interpretación y cumplimiento, las partes se someten a las leyes federales aplicables y a la
              jurisdicción de los tribunales competentes en los Estados Unidos Mexicanos.
            </p>
          </section>

          <div className="legal-actions">
            <Link className="button" href="/privacidad">
              Ver Aviso de Privacidad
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
