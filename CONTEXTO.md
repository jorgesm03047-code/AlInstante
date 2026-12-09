# Contexto de ALInstante

Actualizado el 9 de diciembre de 2026.

## Producto

ALInstante es una aplicación web para comercios que cobran con CoDi por enlaces compartidos en WhatsApp. Se desarrolla para Hackatón México. El comercio crea el cobro, el cliente abre el enlace sin registrarse, solicita el pago y lo autoriza desde una cuenta bancaria compatible con CoDi. Pey envía la confirmación del pago al servidor.

El público incluye tiendas, negocios de comida y prestadores de servicios. La experiencia debe funcionar desde el navegador del celular.

Repositorio: https://github.com/jorgesm03047-code/Hack

## Stack y alojamiento

- Next.js App Router, React, TypeScript y Tailwind CSS.
- Supabase Auth y Postgres con RLS.
- API de Pey para solicitudes CoDi y webhook firmado con Standard Webhooks.
- OpenNext y Wrangler para Cloudflare Workers.
- El despliegue previsto parte del repositorio de GitHub.

Consultar AGENTS.md y las guías locales de la versión instalada de Next.js antes de modificar convenciones del framework.

## Páginas

- / presenta el producto, una imagen de comercio, logos animados, beneficios breves y un ejemplo visual del cobro.
- /como-funciona contiene la demo del chat, el recorrido del pago y ejemplos de uso.
- /ayuda contiene requisitos y preguntas frecuentes.
- /login permite iniciar sesión.
- /registro crea la cuenta y después registra el comercio.
- /auth/confirmar intercambia el código de confirmación por una sesión.
- /panel permite crear cobros, cancelar cobros sin solicitud en curso y consultar su historial.
- /pagar/[token] muestra el importe y permite solicitar el pago.
- /demo y /demo/pagar/[token] ofrecen un modo demostración sin registro, aislado por navegador (`localStorage`), con pagos simulados que nunca llaman a Pey ni a Supabase.
- Hay vistas propias de error y enlaces inexistentes.

Mantener la portada breve y los detalles en sus subpáginas.

## Diseño acordado

- Azul marino y azul de marca, blanco y tonos claros de crema, verde y gris.
- Plus Jakarta Sans para titulares y Manrope para texto y controles, servidas localmente.
- Evitar que acciones secundarias compitan con la principal.
- La cabecera tiene un botón principal y un enlace secundario.
- WhatsApp usa verde #25D366 y su logo.
- Logos de Pey, CoDi y Banco de México en negro sobre gris claro translúcido, con desplazamiento continuo.
- Movimiento visible en el ejemplo del pago, entradas de textos al hacer scroll y estados animados.
- Respetar movimiento reducido y ofrecer pausa en bucles.
- La fotografía actual fue generada con IA. El usuario pidió recuperarla después de probar una versión sin ella.
- Se usaron como referencias Hackatón México, Apple, Stripe y Mercado Pago.
- Se consultaron find-skills, Frontend Design, guías de Vercel y skills de Emil Kowalski. Hay una adaptación de Animated Content de React Bits y su licencia en licenses/.

## Panel y detalle del cobro

Al crear un cobro se redirige a /panel?nuevo=TOKEN y se abre un diálogo con enlace, importe, estado y botón de WhatsApp. También hay una acción Ver detalle por cobro.

El diálogo consulta el estado periódicamente. El logo se arma y gira en bucle junto a “Enlace de pago listo”. Al confirmarse el pago aparece un ticket con efecto de impresión. El comprador también ve un ticket al confirmarse su pago.

El historial filtra Todos, Pendientes, Pagados y Con incidencias, con cantidades por grupo. Los filtros abarcan los últimos 30 cobros cargados. Pendiente usa naranja, pagado verde y errores/cancelado rojo. La cancelación real está conectada al backend mediante `003_cancel_charge.sql` (`cancel_charge`), disponible desde “Ver detalle” solo para cobros que no están pagados ni con una solicitud CoDi en curso (`sending`/`waiting`).

## Datos y seguridad

- Las claves se guardan en .env.local, excluido de Git.
- El navegador no recibe la clave de servicio de Supabase ni las credenciales de Pey.
- Los endpoints identifican cobros por token.
- La confirmación del pago depende del webhook firmado o de la reconciliación con Pey.
- Los intentos inciertos se conservan para evitar solicitudes duplicadas.
- La migración 002_register_merchant.sql registra comercio y miembro en una transacción, con serialización por usuario.
- La migración 003_cancel_charge.sql agrega `charges.cancelled_at`, bloquea `claim_payment` en cobros cancelados y expone `cancel_charge` solo para `service_role`.
- El registro por correo y las URLs de confirmación deben estar habilitados en Supabase.
- CI configurado en `.github/workflows/ci.yml` (`typecheck`, `test`, `build:worker`) y guía reproducible en `DEPLOY.md`.

## Configuración local y red

Ejecutar npm run dev -- --hostname 0.0.0.0 --port 3000.

Para compartir en la misma Wi-Fi, usar la IP local del Mac. La IP observada en esta sesión fue 192.168.100.5. Puede cambiar. El Mac debe permanecer encendido y el servidor debe seguir ejecutándose.

APP_ORIGIN determina los enlaces compartidos. En la demo local debe apuntar al origen accesible desde el celular, y en producción al dominio HTTPS del Worker.

ALINSTANTE_DEV_HOST permite el hostname/IP de desarrollo mediante allowedDevOrigins de Next.js. Es opcional y se configura localmente.

La opción de copiar al portapapeles puede no funcionar por HTTP en otro dispositivo. En ese caso la interfaz muestra el enlace para copiarlo manualmente.

## Pendientes de integración (cuentas externas y pruebas reales)

- Aplicar y confirmar en el Supabase remoto las migraciones `001_init.sql`, `002_register_merchant.sql` y `003_cancel_charge.sql`, y revisar RLS, registro, confirmación de correo y sesión (ver `DEPLOY.md`).
- Vincular el identificador de cuenta receptora activa de Pey al comercio.
- Configurar `PEY_WEBHOOK_SECRET` y el endpoint público `/api/pey` en Pey.
- Conectar el repo de GitHub al Worker en Cloudflare, configurar variables/secretos por entorno, dominio y `APP_ORIGIN`.
- Probar la integración real con Pey (solicitud CoDi, webhook firmado, idempotencia, expiración y reconciliación) y validar el recorrido completo entre dos teléfonos (diálogo, ticket animado e historial con pago real).

## Validación de esta sesión

Se ejecutaron `npm run typecheck`, `npm test` (6 pruebas en Node/PGlite cubriendo `001`, `002`, `003`, cancelación, idempotencia, Standard Webhooks y modo demo), `npm run build:worker` (Next.js 16 + OpenNext para Cloudflare Workers) y `git diff --check`. Todas pasaron sin errores. Queda pendiente la validación con cuentas reales de Supabase, Pey y Cloudflare en dos teléfonos.
