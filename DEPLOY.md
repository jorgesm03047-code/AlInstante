# Procedimiento de migraciones, despliegue y validación

Guía reproducible para llevar **ALInstante** a producción en Supabase, Pey y Cloudflare Workers.

## 1. Supabase remoto (migraciones, RLS y Auth)

### Aplicar migraciones en orden

Ejecuta estos archivos en el **SQL Editor** de Supabase (o con Supabase CLI) estrictamente en este orden:

1. `supabase/migrations/001_init.sql` — tablas, RLS, `claim_payment`, `confirm_payment` y permisos de `service_role`.
2. `supabase/migrations/002_register_merchant.sql` — función transaccional `register_merchant`.
3. `supabase/migrations/003_cancel_charge.sql` — columna `charges.cancelled_at`, actualización de `claim_payment` y función `cancel_charge`.

### Verificar que todo quedó aplicado

Ejecuta esta consulta de comprobación en el SQL Editor:

```sql
-- 1) Tablas con RLS habilitado
select tablename, rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename in ('merchants', 'members', 'charges', 'attempts', 'payment_events')
order by tablename;

-- 2) Columna cancelled_at presente
select column_name, data_type
from information_schema.columns
where table_schema = 'public' and table_name = 'charges' and column_name = 'cancelled_at';

-- 3) Funciones RPC existentes
select proname
from pg_proc
where pronamespace = 'public'::regnamespace
  and proname in ('claim_payment', 'confirm_payment', 'register_merchant', 'cancel_charge')
order by proname;
```

Resultado esperado: las 5 tablas con `rowsecurity = true`, la columna `cancelled_at` (`timestamp with time zone`), y las 4 funciones RPC listadas.

### Revisar Authentication en Supabase

- En **Authentication → Providers → Email**: habilitar registro por correo electrónico.
- En **Authentication → URL Configuration**:
  - **Site URL**: `https://TU_DOMINIO` (el mismo valor que `APP_ORIGIN`).
  - **Redirect URLs**: agregar `https://TU_DOMINIO/auth/confirmar`.
- Probar un registro real, confirmar el correo y verificar que `/auth/confirmar` crea la sesión y redirige al alta de comercio (`/registro` → `/panel`).

## 2. Pey (cuenta receptora y webhook firmado)

1. Vincula una cuenta bancaria receptora compatible con CoDi en el portal de Pey y copia su `bankAccountId`.
2. Asocia ese identificador al comercio en Supabase:

```sql
update public.merchants
set pey_account_id = 'ID_DE_CUENTA_PEY'
where name = 'Nombre de tu comercio';
```

3. En la configuración de tu API key de Pey, registra el webhook apuntando a:
   - `https://TU_DOMINIO/api/pey`
4. Copia el secreto de firma (formato `whsec_...`) para guardarlo como `PEY_WEBHOOK_SECRET`.
5. Comprobación rápida tras desplegar: una petición `POST` sin firma a `https://TU_DOMINIO/api/pey` debe responder `401`.

## 3. Cloudflare Workers (GitHub, variables y dominio)

1. En **Cloudflare Dashboard → Workers & Pages**, conecta el repositorio `jorgesm03047-code/Hack` al Worker `alinstante` (rama de producción: `main`).
2. Configura los comandos de compilación:
   - **Build command**: `npm run build:worker`
   - **Deploy command**: `npm run deploy`
3. Configura las variables y secretos por entorno:
   - Variables de texto:
     - `APP_ORIGIN` = `https://TU_DOMINIO` (sin barra final)
     - `SUPABASE_URL`
     - `SUPABASE_PUBLISHABLE_KEY`
   - Secretos (Secrets):
     - `SUPABASE_SERVICE_ROLE_KEY`
     - `PEY_API_KEY`
     - `PEY_WEBHOOK_SECRET`
4. Asocia el dominio personalizado (o `*.workers.dev`) y confirma que coincide exactamente con `APP_ORIGIN`.

## 4. Validación en producción (dos teléfonos)

1. **Acceso demo (sin registro)**: abrir `https://TU_DOMINIO/demo`, crear un cobro simulado, abrir el enlace demo y confirmar que el pago simulado actualiza el historial y el ticket sin tocar Supabase ni Pey.
2. **Cancelación real**: en `/panel`, crear un cobro de prueba (sin solicitar CoDi), abrir **Ver detalle → Cancelar cobro** y comprobar que aparece como `Cancelado` en **Con incidencias** y que `/pagar/[token]` bloquea nuevas solicitudes.
3. **Pago CoDi real**:
   - Teléfono 1 (comercio): iniciar sesión en `/panel`, crear un cobro pequeño con el celular CoDi del teléfono 2 y compartirlo por WhatsApp.
   - Teléfono 2 (comprador): abrir el enlace, pulsar **Solicitar pago CoDi** y autorizar desde la app bancaria.
   - Confirmar en ambos teléfonos que aparece el ticket animado con referencia bancaria, que el historial cambia a **Pagado**, y que recargar `/pagar/[token]` conserva el comprobante.
4. **Incidencias y recuperación**:
   - Si el webhook se retrasa o falla tras vencer los 6 minutos + 2 minutos de margen, volver a intentar en `/pagar/[token]` consulta `GET /transaction/{pey_id}` en Pey y reconcilia el pago automáticamente si ya fue `PAID`.
   - Si una llamada a Pey termina con error de red o `5xx`, el intento queda bloqueado (`sending`) con aviso de estado incierto para impedir cobros duplicados hasta confirmar en Pey.

