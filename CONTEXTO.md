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
- /panel permite crear cobros y consultar su historial.
- /pagar/[token] muestra el importe y permite solicitar el pago.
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

El historial filtra Todos, Pendientes, Pagados y Con incidencias, con cantidades por grupo. Los filtros abarcan los últimos 30 cobros cargados. Pendiente usa naranja, pagado verde y errores rojo. El texto “Cancelado” y su estilo están preparados, pero no existe una operación de cancelación conectada al backend.

## Datos y seguridad

- Las claves se guardan en .env.local, excluido de Git.
- El navegador no recibe la clave de servicio de Supabase ni las credenciales de Pey.
- Los endpoints identifican cobros por token.
- La confirmación del pago depende del webhook firmado o de la reconciliación con Pey.
- Los intentos inciertos se conservan para evitar solicitudes duplicadas.
- La migración 002_register_merchant.sql registra comercio y miembro en una transacción, con serialización por usuario.
- El registro por correo y las URLs de confirmación deben estar habilitados en Supabase.

## Configuración local y red

Ejecutar npm run dev -- --hostname 0.0.0.0 --port 3000.

Para compartir en la misma Wi-Fi, usar la IP local del Mac. La IP observada en esta sesión fue 192.168.100.5. Puede cambiar. El Mac debe permanecer encendido y el servidor debe seguir ejecutándose.

APP_ORIGIN determina los enlaces compartidos. En la demo local debe apuntar al origen accesible desde el celular, y en producción al dominio HTTPS del Worker.

ALINSTANTE_DEV_HOST permite el hostname/IP de desarrollo mediante allowedDevOrigins de Next.js. Es opcional y se configura localmente.

La opción de copiar al portapapeles puede no funcionar por HTTP en otro dispositivo. En ese caso la interfaz muestra el enlace para copiarlo manualmente.

## Pendientes de integración

- Confirmar que se aplicó 002_register_merchant.sql en el Supabase remoto. El archivo está preparado, pero su aplicación remota no está verificada.
- Vincular el identificador de cuenta receptora activa de Pey al comercio.
- Configurar PEY_WEBHOOK_SECRET y el endpoint público de webhook.
- Desplegar en Cloudflare con APP_ORIGIN y secretos del entorno correctos.
- Probar el recorrido real entre dos teléfonos, con autorización bancaria y confirmación firmada.
- Comprobar el ticket animado con un pago real.
- Implementar cancelación real si se incorpora esa función al producto.

## Validación de esta sesión

Se ejecutó repetidamente npm run typecheck y git diff --check durante los cambios. También se revisaron páginas públicas en Chrome sin interfaz, a 320, 390, 768 y 1440 píxeles, y se comprobó el acceso por IP local. Se verificaron interacciones de la demo y movimiento reducido en versiones intermedias.

Los últimos cambios del panel y del ticket tienen revisión de TypeScript. No se ha verificado el flujo bancario real ni el despliegue de esta revisión en Cloudflare. Las comprobaciones visuales anteriores no equivalen a una prueba completa de cada modificación posterior.
