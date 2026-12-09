import Link from "next/link";
import { SiteFooter } from "../site-footer";

export const metadata = {
  title: "Términos y Condiciones",
  description:
    "Términos y Condiciones integrales de ALInstante, prototipo demostrativo para Hackatón México, alineados con la normativa mexicana aplicable.",
};

export default function TerminosPage() {
  return (
    <main className="landing legal-page">
      <div className="wrap legal-shell">
        <Link href="/" className="back">
          ← Volver al inicio
        </Link>

        <header className="legal-header">
          <span className="auth-eyebrow">Prototipo Hackatón México · Normativa MX · Versión 1.0</span>
          <h1>Términos y Condiciones de Uso</h1>
          <p className="legal-meta">Última actualización: 9 de diciembre de 2026 · Estados Unidos Mexicanos</p>
        </header>

        <article className="sheet legal-body">
          <div className="notice">
            <strong>Aviso importante sobre la naturaleza de esta plataforma:</strong> <strong>ALInstante</strong> es un{" "}
            <strong>prototipo funcional y proyecto demostrativo desarrollado para Hackatón México</strong>. Estos
            Términos y Condiciones rigen de forma integral el uso de <strong>ambas instancias</strong> de la aplicación:
            (i) el <Link href="/demo">Modo Demostración (/demo)</Link>, con datos simulados locales sin movimientos
            reales, y (ii) la <strong>instancia técnica de pruebas</strong> (<code>/panel</code> y{" "}
            <code>/pagar/[token]</code>), diseñada para validar flujos de cobro CoDi® mediante Pey. La plataforma no
            constituye todavía una operación comercial masiva ni una entidad financiera regulada.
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
                <strong>Comercio:</strong> la persona física mayor de edad o usuario evaluador que se registra en{" "}
                <code>/registro</code> o utiliza <code>/demo</code> para generar enlaces de cobro.
              </li>
              <li>
                <strong>Cliente Pagador:</strong> la persona que recibe un enlace de cobro y solicita o autoriza una
                transferencia CoDi® desde su propia aplicación bancaria, o simula el pago en <code>/demo</code>.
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
              Al marcar la casilla de aceptación (siempre desmarcada por defecto) en el registro o antes de solicitar un
              pago CoDi®, el usuario manifiesta su <strong>consentimiento expreso, libre e inequívoco</strong> respecto
              de estos Términos y del <Link href="/privacidad">Aviso de Privacidad Integral</Link>, en términos de los
              artículos 80, 89, 89 Bis y 93 del <strong>Código de Comercio</strong> y del artículo 76 Bis de la{" "}
              <strong>Ley Federal de Protección al Consumidor (LFPC)</strong>. Si no estás de acuerdo con alguna
              disposición, debes abstenerte de utilizar la Plataforma.
            </p>
          </section>

          <section>
            <h2>3. Deslinde Financiero, CoDi® / SPEI® y LRITF (Ley Fintech)</h2>
            <p>
              <strong>ALInstante opera exclusivamente como software e interfaz tecnológica de intermediación.</strong>{" "}
              Para evitar cualquier ambigüedad regulatoria en México:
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
                receptora previamente validada y con estado <code>ACTIVE</code> ante Banxico y Pey.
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
                <em>“Solicitar pago CoDi”</em> no debita fondos automáticamente; el Cliente Pagador siempre debe revisar
                y autorizar expresamente el pago dentro de la aplicación de su banco.
              </li>
              <li>
                <strong>Vigencia de la solicitud:</strong> cada intento CoDi® tiene una vigencia de{" "}
                <strong>6 minutos</strong> (más un margen de <strong>2 minutos</strong> de confirmación bancaria). Si
                vence sin pagarse, el enlace permite iniciar un nuevo intento previa verificación de estado.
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
                <strong>Irreversibilidad de pagos CoDi®/SPEI®:</strong> una vez autorizado un pago real en la aplicación
                bancaria del Cliente Pagador, la transferencia es definitiva e irreversible por parte de ALInstante.
                Cualquier solicitud de devolución o aclaración deberá tramitarse directamente con el Comercio emisor o,
                en su caso, con la institución bancaria correspondiente.
              </li>
            </ul>
          </section>

          <section>
            <h2>6. Conservación de Mensajes de Datos y Valor Probatorio (NOM-151-SCFI-2016)</h2>
            <p>
              Las aceptaciones electrónicas, la creación de cobros, las referencias bancarias y los eventos de
              confirmación recibidos mediante webhooks firmados criptográficamente (<em>Standard Webhooks</em>) se
              registran como <strong>mensajes de datos</strong> conforme al Título Segundo del Libro Segundo del Código
              de Comercio.
            </p>
            <p>
              La arquitectura preserva la integridad e idempotencia de cada evento de pago. En caso de evolucionar a
              operación comercial formal, los registros contractuales y transaccionales podrán respaldarse adicionalmente
              con constancias de conservación y sellos digitales de tiempo emitidos por un Prestador de Servicios de
              Certificación (PSC) autorizado conforme a la <strong>NOM-151-SCFI-2016</strong>.
            </p>
          </section>

          <section>
            <h2>7. Condiciones Específicas del Modo Demostración (/demo)</h2>
            <p>
              El <Link href="/demo">Modo Demostración</Link> está habilitado para que jueces, comercios y visitantes
              evalúen el flujo completo sin registrarse:
            </p>
            <ul>
              <li>
                Todos los cobros, referencias (<code>DEMO-CODI-XXXXXX</code>) y comprobantes son{" "}
                <strong>100% simulados</strong> y se almacenan exclusivamente en el navegador del usuario (
                <code>localStorage</code>).
              </li>
              <li>
                Ninguna acción realizada en <code>/demo</code> contacta a Pey, Banxico, instituciones bancarias ni a la
                base de datos de producción.
              </li>
              <li>
                Los datos simulados pueden borrarse en cualquier momento mediante el botón <em>Reiniciar demo</em> o al
                limpiar el almacenamiento del navegador.
              </li>
            </ul>
          </section>

          <section>
            <h2>8. Seguridad Técnica, Disponibilidad y Limitación de Responsabilidad</h2>
            <p>
              En cumplimiento del artículo 76 Bis fracción II de la LFPC, ALInstante implementa controles técnicos de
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
              <strong>WhatsApp</strong> son marcas registradas de sus respectivos titulares y su mención responde
              exclusivamente a fines descriptivos de compatibilidad tecnológica, sin implicar patrocinio ni afiliación
              institucional.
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
                nueva versión con su fecha de entrada en vigor en esta misma ruta. El uso posterior implica su
                aceptación.
              </li>
              <li>
                <strong>Separabilidad (nulidad parcial):</strong> si alguna cláusula resultara inválida o inaplicable
                por autoridad competente, las demás conservarán plena vigencia y eficacia.
              </li>
              <li>
                <strong>Ley aplicable y jurisdicción:</strong> estos Términos se rigen por las leyes federales vigentes
                en los Estados Unidos Mexicanos, sometiéndose las partes a los tribunales competentes en territorio
                mexicano y renunciando a cualquier otro fuero que pudiera corresponderles.
              </li>
            </ul>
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
