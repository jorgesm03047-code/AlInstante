import Link from "next/link";
import { PEY_TEST_LIMIT_MESSAGE } from "../../lib/payment";
import { SiteFooter } from "../site-footer";

export const metadata = {
  title: "Términos y Condiciones",
  description:
    "Condiciones de acceso al panel del jurado y de uso de los enlaces de prueba CoDi® de ALInstante.",
};

export default function TerminosPage() {
  return (
    <main className="landing legal-page">
      <div className="wrap legal-shell">
        <Link href="/" className="back">
          ← Volver al inicio
        </Link>

        <header className="legal-header">
          <span className="auth-eyebrow">Hackatón México · Versión 1.2</span>
          <h1>Términos y Condiciones de Uso</h1>
          <p className="legal-meta">Última actualización: 15 de diciembre de 2026 · Estados Unidos Mexicanos</p>
        </header>

        <article className="sheet legal-body">
          <div className="notice">
            <strong>ALInstante es un prototipo funcional de Hackatón México.</strong> El registro público de comercios
            estará disponible próximamente. Durante la evaluación, el jurado puede iniciar sesión con las credenciales
            que recibió y generar enlaces de prueba. Si el pagador autoriza la solicitud en su banco, el pago es real.
          </div>

          <section>
            <h2>1. Definiciones</h2>
            <ul>
              <li>
                <strong>ALInstante o la Plataforma:</strong> la aplicación web accesible en este dominio, creada como
                proyecto demostrativo para Hackatón México para generar, compartir y dar seguimiento a enlaces de cobro
                CoDi®.
              </li>
              <li>
                <strong>Comercio o jurado:</strong> persona con una cuenta habilitada para generar y consultar
                enlaces de cobro desde el panel.
              </li>
              <li>
                <strong>Cliente pagador:</strong> persona que recibe un enlace de cobro. Puede abrirlo sin crear una
                cuenta en ALInstante y, si decide pagar, autoriza el importe en su aplicación bancaria.
              </li>
              <li>
                <strong>Solicitud CoDi®:</strong> el mensaje de cobro digital enviado a través de la plataforma de Pey
                hacia la infraestructura de Cobro Digital (CoDi®) del Banco de México.
              </li>
              <li>
                <strong>Proveedores de Infraestructura:</strong> terceros tecnológicos independientes que intervienen en
                la operación técnica de la plataforma (Pey para conectividad CoDi®, Supabase para autenticación y base de
                datos, y Cloudflare para alojamiento seguro).
              </li>
            </ul>
          </section>

          <section>
            <h2>2. Objeto, Capacidad Legal y Aceptación Expresa</h2>
            <p>
              El acceso y uso de ALInstante están dirigidos exclusivamente a personas mayores de 18 años con capacidad
              legal para contratar conforme a la legislación de los Estados Unidos Mexicanos.
            </p>
            <p>
              El jurado puede consultar estos Términos y el <Link href="/privacidad">Aviso de Privacidad</Link>{" "}
              desde el inicio de sesión. Antes de solicitar un pago, la página del cobro muestra una casilla para
              aceptar los Términos y el Aviso de Privacidad. Esta casilla es independiente de la autorización bancaria.
            </p>
          </section>

          <section>
            <h2>3. Deslinde Financiero, CoDi® / SPEI® y LRITF (Ley Fintech)</h2>
            <p>
              <strong>ALInstante opera exclusivamente como software para generar y dar seguimiento a solicitudes de cobro.</strong>{" "}
            </p>
            <ul>
              <li>
                ALInstante <strong>no es una institución de banca múltiple</strong>, no es una sociedad financiera
                popular, no es una Institución de Fondos de Pago Electrónico (IFPE) ni una Institución de Financiamiento
                Colectivo (IFC) en términos de la{" "}
                <strong>Ley para Regular las Instituciones de Tecnología Financiera (LRITF)</strong>.
              </li>
              <li>
                ALInstante <strong>no capta recursos del público</strong>, no abre ni administra cuentas de depósito, no
                recibe, retiene, custodia ni dispersa dinero de Comercios ni de Clientes Pagadores, y no otorga crédito
                ni financiamiento.
              </li>
              <li>
                En la instancia técnica de cobros reales, toda transferencia ocurre <strong>directamente cuenta a cuenta</strong>{" "}
                entre el banco del Cliente Pagador y la cuenta bancaria receptora del Comercio, a través de la
                infraestructura de <strong>CoDi® / SPEI®</strong> operada por el <strong>Banco de México</strong> y la
                integración técnica de <strong>Pey</strong>.
              </li>
              <li>
                El Comercio reconoce que para procesar cobros reales es indispensable vincular una cuenta bancaria
                receptora activa y vinculada en Pey.
              </li>
            </ul>
          </section>

          <section>
            <h2>4. Transparencia de Importes, Obligaciones del Comercio y Uso Prohibido (LFPC y NMX-COE-001-SCFI-2018)</h2>
            <p>
              En apego al artículo 76 Bis y 76 Bis 1 de la <strong>LFPC</strong> y a los lineamientos de la{" "}
              <strong>NMX-COE-001-SCFI-2018</strong> (Norma Mexicana de Comercio Electrónico):
            </p>
            <ul>
              <li>
                Todos los importes se presentan en <strong>pesos mexicanos (MXN)</strong> con el concepto del cobro de
                forma visible antes de que el Cliente Pagador solicite el pago. ALInstante no agrega cargos ocultos,
                comisiones sorpresa ni cobros recurrentes o suscripciones automáticas.
              </li>
              <li>
                El Comercio es el <strong>único y exclusivo responsable</strong> de la relación comercial subyacente:
                existencia, calidad, licitud y entrega de los bienes o servicios, exactitud del importe y del número
                celular capturado, emisión de comprobantes fiscales digitales por internet (CFDI) ante el SAT, garantías,
                cambios, reembolsos y atención de reclamaciones de sus clientes.
              </li>
              <li>
                Koshi, operadora de pey, no participa en la relación entre el comercio o el equipo y el pagador.
                La entrega, las devoluciones y las aclaraciones sobre la compra corresponden al comercio o al equipo.
                Para aclaraciones sobre la transferencia, el pagador puede acudir a su banco.
              </li>
              <li>
                El uso del API está sujeto a la{" "}
                <a href="https://pey.mx/legal/terminos-api">Política de Uso Aceptable de pey</a>.
                Durante la evaluación, genera solicitudes únicamente con un celular propio y con un concepto de prueba.
              </li>
              <li>
                <strong>Conductas estrictamente prohibidas:</strong> queda prohibido utilizar ALInstante para operaciones
                ilícitas, fraude, suplantación de identidad, envío masivo no solicitado (spam) de solicitudes CoDi®,
                simulación de actos jurídicos, operaciones con recursos de procedencia ilícita (PLD/FT), pruebas de
                intrusión no autorizadas o vulneración de controles de seguridad. El equipo de ALInstante podrá suspender
                o cancelar inmediatamente el acceso ante cualquier indicio de uso indebido.
              </li>
            </ul>
          </section>

          <section>
            <h2>5. Flujo Operativo, Vigencia, Cancelaciones, Reconciliación e Irreversibilidad</h2>
            <ul>
              <li>
                <strong>Confirmación bancaria obligatoria:</strong> generar un enlace o pulsar{" "}
                <em>“Pagar con CoDi”</em> no debita fondos automáticamente; el Cliente Pagador siempre debe revisar
                y autorizar expresamente el pago dentro de la aplicación de su banco.
              </li>
              <li>
                <strong>Vigencia de la solicitud:</strong> cada solicitud CoDi® nueva se puede autorizar durante{" "}
                <strong>1 hora desde el envío</strong>. Tras vencer, la plataforma espera al menos 2 minutos y
                comprueba su estado antes de permitir otro intento desde el mismo enlace.
              </li>
              <li>
                <strong>Reglas de cancelación:</strong> el Comercio solo puede cancelar un cobro desde su panel cuando
                el cobro no haya sido pagado y no exista una solicitud bancaria en curso (<code>sending</code> o{" "}
                <code>waiting</code>). Una vez cancelado, el enlace bloquea permanentemente nuevas solicitudes.
              </li>
              <li>
                <strong>Prevención de duplicados y estado incierto:</strong> ante cortes de conexión, tiempos de espera
                excedidos o respuestas ambiguas de red, la Plataforma retiene el bloqueo del intento para impedir cobros
                duplicados y ejecuta reconciliación automática con Pey cuando corresponde antes de permitir un nuevo
                intento.
              </li>
              <li>
                <strong>Irreversibilidad de pagos CoDi®/SPEI®:</strong> una vez ejecutada la transferencia, ALInstante carece de acceso a los fondos para revertirla o devolverla.
                Cualquier solicitud de devolución o aclaración deberá tramitarse directamente con el Comercio emisor o,
                en su caso, con la institución bancaria correspondiente.
              </li>
            </ul>
          </section>

          <section>
            <h2>6. Confirmación y comprobantes</h2>
            <p>
              El panel y el enlace de pago muestran el estado que la plataforma puede confirmar con Pey. El ticket de
              ALInstante resume la operación. Para una aclaración bancaria, conserva el comprobante de tu banco y, cuando
              esté disponible, consulta el{" "}
              <a href="https://www.banxico.org.mx/cep/">Comprobante Electrónico de Pago de Banco de México</a>.
            </p>
          </section>

          <section>
            <h2>7. Cobros de prueba del jurado</h2>
            <ul>
              <li>
                <strong>{PEY_TEST_LIMIT_MESSAGE}</strong> El panel del jurado utiliza la cuenta de prueba habilitada
                en Pey. Antes de autorizar, revisa que el importe y el beneficiario coincidan con los datos de la prueba.
              </li>
              <li>
                El centavo se transfiere a la cuenta de prueba de Pey. La prueba no contempla devoluciones porque
                realiza una transferencia real y ALInstante no recibe ni administra ese dinero.
              </li>
              <li>
                Para enviar una solicitud, usa un celular propio asociado a CoDi. Si necesitas activar el servicio, consulta{" "}
                <Link href="/ayuda#activar-codi">la guía de tu banco en Ayuda</Link>.
              </li>
            </ul>
          </section>

          <section>
            <h2>8. Seguridad Técnica, Disponibilidad y Limitación de Responsabilidad</h2>
            <p>
              ALInstante implementa controles técnicos de
              seguridad que incluyen cifrado TLS/HTTPS con HSTS, política estricta de seguridad de contenidos (CSP),
              protección contra incrustación no autorizada (<code>X-Frame-Options: DENY</code>), encabezados{" "}
              <code>no-store</code> en rutas sensibles, aislamiento de registros por comercio mediante Row Level Security
              (RLS), verificación criptográfica de webhooks y ocultamiento del número celular del cliente en la página
              pública de pago.
            </p>
            <p>
              Dado su carácter de <strong>prototipo demostrativo de hackatón</strong>, ALInstante se proporciona{" "}
              <strong>“tal cual” y “según disponibilidad”</strong>. El equipo desarrollador no garantiza operación
              ininterrumpida ni asume responsabilidad por: (a) fallas, mantenimientos o rechazos atribuibles a bancos,
              SPEI®/CoDi®, Pey, WhatsApp, Supabase o Cloudflare; (b) errores en el importe, concepto o celular capturado
              por el Comercio; (c) incumplimientos del Comercio frente a sus clientes; ni (d) daños indirectos, pérdida
              de ingresos o caso fortuito y fuerza mayor.
            </p>
          </section>

          <section>
            <h2>9. Propiedad Intelectual y Marcas de Terceros</h2>
            <p>
              El código fuente, diseño visual, textos, logotipos propios e interfaz de ALInstante pertenecen a sus
              autores conforme a la Ley Federal del Derecho de Autor y la Ley Federal de Protección a la Propiedad
              Industrial, sin perjuicio de las licencias de componentes de código abierto declaradas en el proyecto.
            </p>
            <p>
              <strong>CoDi®</strong>, <strong>SPEI®</strong>, <strong>Banco de México</strong>, <strong>Pey</strong> y{" "}
              <strong>WhatsApp</strong>, así como los nombres y logotipos de los bancos que aparecen en Ayuda,
              corresponden a sus respectivos titulares. Se muestran para identificar los servicios y orientar al usuario
              hacia las guías de cada institución. ALInstante es un proyecto independiente desarrollado para Hackatón
              México. Su participación y la integración técnica no implican alianza ni respaldo institucional.
            </p>
          </section>

          <section>
            <h2>10. Aclaraciones, PROFECO, Modificaciones, Separabilidad y Jurisdicción</h2>
            <ul>
              <li>
                <strong>Atención y aclaraciones:</strong> para soporte sobre la plataforma consulta{" "}
                <Link href="/ayuda">Ayuda</Link>. Las reclamaciones relacionadas con productos, servicios o reembolsos
                corresponden al Comercio emisor, quedando a salvo los derechos del consumidor ante la{" "}
                <strong>Procuraduría Federal del Consumidor (PROFECO)</strong>.
              </li>
              <li>
                <strong>Modificaciones:</strong> estos Términos pueden actualizarse en cualquier momento publicando la
                nueva versión y su fecha en esta página.
              </li>
              <li>
                <strong>Separabilidad (nulidad parcial):</strong> si alguna cláusula resultara inválida o inaplicable
                por autoridad competente, las demás conservarán plena vigencia y eficacia.
              </li>
              <li>
                <strong>Ley aplicable y jurisdicción:</strong> estos Términos se rigen por las leyes federales vigentes
                en los Estados Unidos Mexicanos. El usuario conserva los derechos y vías de reclamación que le reconoce la
                legislación aplicable.
              </li>
            </ul>
          </section>

          <div className="legal-actions">
            <Link className="button" href="/privacidad">
              Ver Aviso de Privacidad
            </Link>
            <Link className="button secondary" href="/login">
              Iniciar sesión
            </Link>
          </div>
        </article>
      </div>
      <SiteFooter />
    </main>
  );
}
