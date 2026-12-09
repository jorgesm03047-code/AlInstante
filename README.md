# ALInstante

Envía un cobro por WhatsApp. El cliente solicita el pago CoDi desde el enlace, lo autoriza en su banco y ambos ven la confirmación de Pey.

## Configuración local

1. Usa Node.js 24. Ejecuta `npm ci`.
2. Crea un proyecto en Supabase y ejecuta en orden `supabase/migrations/001_init.sql`, `supabase/migrations/002_register_merchant.sql` y `supabase/migrations/003_cancel_charge.sql` en el editor SQL. En Authentication habilita el registro por correo y agrega `APP_ORIGIN/auth/confirmar` a las URLs permitidas para la confirmación. Para una demo con acceso cerrado, deshabilita el registro abierto y crea las cuentas en Authentication.
   - También puedes probar el flujo sin registro ni llamadas a Pey en `/demo`.
3. En Pey vincula la cuenta receptora y obtén su identificador de cuenta activa CoDi. Si el usuario ya registró su comercio en la app, actualiza únicamente su `pey_account_id` en Supabase. Para una cuenta creada manualmente y todavía sin comercio, usa su UUID de Supabase y el ID de cuenta de Pey en este SQL:

   ```sql
   with merchant as (
     insert into public.merchants (name, pey_account_id)
     values ('Fonda Lupita', 'ID_DE_CUENTA_PEY')
     returning id
   )
   insert into public.members (user_id, merchant_id)
   select 'UUID_DE_AUTH'::uuid, id from merchant;
   ```

4. Copia `.env.example` a `.env.local`, completa las credenciales y ejecuta `npm run dev`. Para enlaces entre teléfonos, configura `APP_ORIGIN` con la URL pública.
5. Ejecuta `npm run typecheck` y `npm run build:worker`. Para inspeccionar el runtime de Cloudflare, usa `npm run preview` con las variables locales de Wrangler en `.dev.vars`.

## Cloudflare desde GitHub

En Cloudflare Workers Builds, crea o conecta el Worker `alinstante` al repo `jorgesm03047-code/Hack` con rama de producción `main`. Usa `npm run build:worker` como Build command y `npm run deploy` como Deploy command. Configura las variables y secretos en el entorno del Worker, con `APP_ORIGIN` igual a su origen HTTPS público. Consulta el procedimiento completo de migraciones, secretos y validación en `DEPLOY.md`.

En el portal de Pey, configura el webhook de la API key en `https://TU_DOMINIO/api/pey`. Guarda el secreto firmado como `PEY_WEBHOOK_SECRET`. La página pública no obtiene el celular ni la clave de Pey.

## Prueba real y demo

1. En el teléfono del comercio, inicia sesión, crea un cobro pequeño con el número autorizado de la persona que participa y abre WhatsApp.
2. En el teléfono comprador, abre el enlace, solicita el pago y revisa cómo lo presenta el banco. El banco y la cuenta deben ser compatibles y estar habilitados para CoDi.
3. Autoriza el cobro. Comprueba que el enlace y el historial indican que se pagó, y que el enlace conserva la referencia al recargar.
4. Si el banco no muestra la solicitud, comprueba el número y la configuración CoDi. Si el envío a Pey tuvo un resultado incierto, el intento queda bloqueado para prevenir duplicados. El operador debe confirmar el estado con Pey antes de liberar el intento.

### Descripción para la entrega

ALInstante permite a un comercio crear un cobro, compartir su enlace por WhatsApp y seguir su estado. El cliente abre el enlace en su celular, solicita el cobro CoDi con Pey y autoriza desde su banco. Una confirmación firmada de Pey actualiza el mismo cobro para comprador y comercio.

### Guion de video

- **0:00–0:25** El problema: cobrar por chat y saber cuándo realmente llegó el pago.
- **0:25–1:05** Crear el cobro y compartirlo por WhatsApp.
- **1:05–2:10** Abrir el enlace en otro teléfono, pedir la solicitud y autorizar el cobro real.
- **2:10–2:45** Mostrar la confirmación en ambas pantallas y recargar el enlace.

Componentes de terceros: Next.js, React, Tailwind CSS, Supabase, Standard Webhooks, OpenNext y Wrangler. Se usan los servicios de Pey, WhatsApp y Cloudflare. El emblema de ALInstante se generó con ImageGen.

Las marcas mostradas en la portada se obtuvieron de los [recursos oficiales de Pey](https://docs.pey.mx/brand-assets/) y el [sitio oficial de CoDi](https://www.codi.org.mx/). La franja identifica el papel de cada tecnología.
