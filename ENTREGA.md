# ALInstante · Entrega Hackatón México 2026

**Portal:** [pey.build](https://pey.build)
**Cierre:** 15 de diciembre de 2026 a las 23:59, hora de Ciudad de México.
**Demo pública:** [ALInstante /demo](https://alinstante.jorgesm03047.workers.dev/demo)
**Código fuente:** [ALInstante en GitHub](https://github.com/jorgesm03047-code/AlInstante)
**Equipo:** Jorge David Santos Márquez y Blanca Jazmin Del Carmen Pérez. Usar los nombres tal como aparecen vinculados en el portal.

## Descripción para la postulación

ALInstante ayuda a pequeños comercios a cobrar pedidos que ya coordinan por WhatsApp. El vendedor registra el importe y el concepto, genera un enlace y lo comparte en el chat. El comprador puede abrirlo sin cuenta, revisar el cobro y solicitar una notificación CoDi para autorizar el pago en la aplicación de su banco.

ALInstante usa la API de Pey para generar la notificación CoDi y procesa su webhook firmado para reflejar el resultado en el enlace y en el panel del comercio. Así el negocio puede comprobar el pago en el pedido correspondiente sin depender de una captura que le envíe el cliente. La app incluye un recorrido público que permite explorar la experiencia con pagos simulados.

## Instrucciones para el jurado

1. Abre la [demo pública](https://alinstante.jorgesm03047.workers.dev/demo) desde el navegador de tu celular o computadora.
2. Crea un cobro de ejemplo con importe, concepto y un número ficticio de diez dígitos. Tras guardarlo aparece un diálogo con el estado y el enlace.
3. Pulsa **Abrir página de pago** o la acción equivalente en el detalle. Mantén la prueba en el mismo navegador y perfil para compartir el almacenamiento de la demo entre las dos pestañas.
4. Pulsa **Pagar con CoDi (simulado)** y después **Autorizar pago en banco**. Aparece el ticket y el cobro cambia a **Pagado** en el panel de demo.
5. Para explorar el panel con sesión, entra al [inicio de sesión](https://alinstante.jorgesm03047.workers.dev/login) con las credenciales de prueba del campo privado del portal. El comercio de revisión permite un cobro CoDi real de $0.01 MXN por solicitud, dirigido a la cuenta oficial de prueba de Pey. El titular mostrado en el banco es Ramón Orraca Lascurain. Pey indica que los pagos a esa cuenta no se devuelven. Para explorar sin transferir dinero, usa la demo pública.

## Componentes de terceros

Next.js, React, TypeScript, Tailwind CSS, Supabase, OpenNext, Cloudflare Workers y Standard Webhooks. La integración usa la API de Pey y CoDi. El repositorio incluye una adaptación de Animated Content de React Bits y las fuentes usadas por el proyecto, con avisos en [licenses/](licenses/). Se muestran marcas de terceros para identificar las tecnologías integradas.

Antes de enviar, el equipo debe confirmar si reutilizó materiales propios anteriores al periodo de construcción y declararlos si aplica.

## Guion para el video de entrega

- **0:00–0:20.** Un pequeño comercio toma pedidos por WhatsApp y necesita comprobar el pago antes de entregar.
- **0:20–0:55.** Crear un cobro y mostrar el enlace en WhatsApp.
- **0:55–1:35.** Abrir el enlace, mostrar importe y concepto, solicitar la notificación CoDi con Pey y autorizarla en el banco.
- **1:35–2:10.** Volver al panel y mostrar la actualización del estado y el ticket tras la confirmación.
- **2:10–2:25.** Mostrar la URL pública y el modo de exploración del jurado.

La grabación final requiere una cuenta receptora activa y una confirmación comprobada de Pey. El recorrido simulado es material de apoyo. Subir el video final como público o accesible por enlace y verificar que abre sin iniciar sesión.

[Reglas oficiales de entrega](https://hackatonmexico.com/reglas#10-entrega)

## Respaldo con QR hacia Pey

El QR del respaldo abre el checkout alojado de Pey. Un QR CoDi directo de Pey
puede aceptar más de un pago mientras esté vigente. El respaldo de ALInstante
reserva el mismo cobro para una sola vía, verifica la configuración de pago
único y CoDi, y marca **Pagado** tras un evento firmado confirmado con la API.

Para activarlo se requiere aplicar `005_hosted_payment.sql` y confirmar con Pey
que la llave del Worker tiene el checkout habilitado exclusivamente para CoDi,
que liquida a la cuenta receptora prevista y que lo cierra después del primer pago.
Después se configura el ID de esa cuenta en `PEY_HOSTED_ACCOUNT_ID`. La API de
creación del checkout no permite elegir la cuenta de destino ni fijar su vigencia.
Una vez compartido, ALInstante conserva la reserva mientras Pey no confirme el
pago. [API de enlaces de Pey](https://docs.pey.mx/docs/api/create-payment-link/)
