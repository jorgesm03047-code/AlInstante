# ALInstante

Envía un cobro por WhatsApp con tarjeta visual automática. Tu cliente solicita el pago CoDi® desde el enlace, lo autoriza en su banco y ambos ven la confirmación firmada de Pey al instante.

- **Sitio en vivo:** https://alinstante.jorgesm03047.workers.dev
- **Modo demostración (sin registro ni llamadas a Pey):** https://alinstante.jorgesm03047.workers.dev/demo

## Características principales

- **Panel de comercio (`/panel`):** creación de enlaces de cobro, tarjetas KPI (*Cobrado*, *Por cobrar*, *Por autorizar*, *Incidencias y cancelados*), búsqueda, ordenamiento, filtros por categoría y diálogo de detalle con ticket animado.
- **Tarjetas PNG dinámicas para WhatsApp:** cada cobro genera una tarjeta cuadrada (`900×900`) con logo, marca, monto y concepto para vista previa automática (`og:image`) y compartir imagen directa.
- **Cancelación real y protección contra duplicados:** los cobros sin solicitud bancaria en curso pueden cancelarse desde el backend (`003_cancel_charge.sql`); los intentos inciertos se bloquean y reconcilian con Pey antes de liberar reintentos.
- **Modo demostración aislado (`/demo`):** permite probar todo el recorrido (crear cobro, abrir enlace de pago, simular autorización bancaria y ver el ticket) usando `localStorage` local sin tocar Supabase ni Pey.
- **Seguridad y cumplimiento en México:** cabeceras HTTP estrictas (CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`, `no-store` en rutas sensibles), RLS en Postgres, validación de firma con Standard Webhooks, y páginas legales de [Términos y Condiciones](https://alinstante.jorgesm03047.workers.dev/terminos) y [Aviso de Privacidad](https://alinstante.jorgesm03047.workers.dev/privacidad) con aceptación obligatoria.

## Stack

- **Frontend y API:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS y `next/og`.
- **Datos y Auth:** Supabase Auth y Postgres con Row Level Security (RLS).
- **Pagos:** API CoDi® de Pey y verificación criptográfica con Standard Webhooks.
- **Despliegue y CI:** OpenNext + Cloudflare Workers y GitHub Actions (`.github/workflows/ci.yml`).

## Configuración local

1. Usa **Node.js 24** y ejecuta `npm ci`.
2. Crea un proyecto en Supabase y aplica en orden las migraciones:
   - `supabase/migrations/001_init.sql`
   - `supabase/migrations/002_register_merchant.sql`
   - `supabase/migrations/003_cancel_charge.sql`
3. Vincula tu cuenta bancaria receptora CoDi® activa en Pey y asocia su `bankAccountId` al comercio en Supabase:

   ```sql
   update public.merchants
   set pey_account_id = 'ID_DE_CUENTA_PEY'
   where name = 'Mesa Norte';
   ```

4. Copia `.env.example` a `.env.local`, completa tus variables y ejecuta:

   ```bash
   npm run dev
   ```

5. Para verificar tipos, pruebas automatizadas y el bundle de Cloudflare Workers:

   ```bash
   npm run typecheck
   npm test
   npm run build:worker
   ```

## Despliegue en Cloudflare Workers

1. Conecta el repositorio en **Cloudflare Workers & Pages** (rama `main`) con:
   - **Build command:** `npm run build:worker`
   - **Deploy command:** `npm run deploy`
2. Configura las variables y secretos del entorno (`APP_ORIGIN`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `PEY_API_KEY`, `PEY_WEBHOOK_SECRET`).
3. En el portal de Pey, apunta el webhook de tu API key a `https://TU_DOMINIO/api/pey` y guarda el secreto firmado en `PEY_WEBHOOK_SECRET`.

## Licencias y créditos

Componentes de terceros: Next.js, React, Tailwind CSS, Supabase, Standard Webhooks, OpenNext y Wrangler. Se integran los servicios de Pey, WhatsApp y Cloudflare. Las licencias de tipografías y adaptaciones de UI se encuentran en `licenses/`.

Las marcas mostradas en la portada se obtuvieron de los [recursos oficiales de Pey](https://docs.pey.mx/brand-assets/) y el [sitio oficial de CoDi®](https://www.codi.org.mx/) únicamente con fines informativos.
