# ALInstante · Entrega Hackatón México 2026

- **Portal** [pey.build](https://pey.build)
- **Cierre** 15 de diciembre de 2026 a las 23:59, hora de Ciudad de México.
- **Demo pública con credenciales de evaluación** [Inicio de sesión de ALInstante](https://alinstante.jorgesm03047.workers.dev/login)
- **Video del pago real** [ALInstante en YouTube](https://youtu.be/pO5HbnPhfTM)
- **Código fuente** [ALInstante en GitHub](https://github.com/jorgesm03047-code/AlInstante)
- **Equipo** Jorge David Santos Márquez y Blanca Jazmin Del Carmen Pérez. Usar los nombres tal como aparecen vinculados en el portal.

## Descripción para la postulación

ALInstante es un proyecto independiente desarrollado para Hackatón México. Ayuda a pequeños comercios a cobrar pedidos que ya coordinan por WhatsApp. El vendedor registra el importe y el concepto, genera un enlace y lo comparte en el chat. El comprador abre el enlace sin cuenta, revisa el cobro y solicita una notificación CoDi para autorizar el pago en la aplicación de su banco.

ALInstante usa la API de Pey para generar la notificación CoDi y procesa su webhook firmado para reflejar el resultado en el enlace y en el panel del comercio. Así el negocio puede comprobar el pago en el pedido correspondiente sin depender de una captura enviada por el cliente. El video muestra un cobro real de $0.01 MXN en producción.

## Instrucciones para el jurado

1. Abre el [inicio de sesión de ALInstante](https://alinstante.jorgesm03047.workers.dev/login) con las credenciales de evaluación del campo privado de la entrega. Verás el comercio **ALInstante · Jurado**.
2. Crea un cobro. El importe está fijo en **$0.01 MXN**. Escribe un concepto y un número de celular propio con CoDi habilitado en tu app bancaria.
3. En el detalle, pulsa **Enviar por WhatsApp** o abre el enlace desde el celular del pagador. El comprador puede abrirlo sin registrarse.
4. Pulsa **Pagar con CoDi**, abre la notificación en la app bancaria y confirma el importe y el destinatario antes de autorizar. Es un pago real de un centavo a la cuenta de prueba habilitada en pey. Confirma que el banco muestre el beneficiario que indica la pantalla de pago antes de autorizar. La prueba no contempla devoluciones.
5. Deja abierto el detalle en el panel del comercio y vuelve al enlace del comprador para comprobar que aparecen el estado **Pagado** y el ticket. El [video de entrega](https://youtu.be/pO5HbnPhfTM) muestra un cobro ya completado.

## Declaración de trabajo previo y video

El equipo declara que no reutilizó código, diseños ni otros materiales propios anteriores al periodo de construcción de Hackatón México. Los componentes de terceros se identifican abajo.

La demostración dura 56 segundos y registra un cobro real de $0.01 MXN en producción. Muestra la creación del cobro, el envío del enlace por WhatsApp, la autorización bancaria y la confirmación del pago en ALInstante. La transferencia utiliza la [cuenta de prueba documentada por pey](https://docs.pey.mx/docs/tutorials/getting-started/create-an-api-key/).

## Componentes de terceros

Next.js, React, TypeScript, Tailwind CSS, Supabase, OpenNext, Cloudflare Workers, Standard Webhooks y el paquete `qrcode`. La integración usa la API de Pey y CoDi. El repositorio incluye una adaptación de Animated Content de React Bits y las fuentes usadas por el proyecto, con avisos en [licenses/](licenses/). Se muestran marcas de terceros para identificar las tecnologías integradas. La sección de Ayuda identifica a las instituciones por nombre y enlaza a sus guías de activación.

Usa datos propios o ficticios en las pruebas. Las credenciales vigentes de evaluación se comparten en el campo privado de la entrega.

[Reglas oficiales de entrega](https://hackatonmexico.com/reglas#10-entrega)
