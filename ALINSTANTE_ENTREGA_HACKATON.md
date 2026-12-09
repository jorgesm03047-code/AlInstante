# ALInstante

## Documentación funcional y anexo técnico

**Hackatón México 2026**  
**Fecha:** 9 de diciembre de 2026  
**Repositorio:** [ALInstante](https://github.com/jorgesm03047-code/Hack)  
**Referencia del código:** rama `main`, árbol Git `755b5e9202c0c8c81b78c78b23d030e25d2881c7`.

## Descripción del proyecto para la postulación

**ALInstante: cobros CoDi por WhatsApp con confirmación automática**

ALInstante facilita los cobros por WhatsApp. Desde un panel web, el comercio registra el número de celular del cliente, el importe y el concepto del cobro. Con estos datos, el sistema genera un enlace único que se puede compartir por chat. El comprador abre el enlace, solicita el cobro CoDi mediante la API de Pey y autoriza el pago desde la aplicación de su banco compatible con CoDi.

Cuando Pey informa el resultado del pago, ALInstante verifica la notificación y actualiza el estado del cobro. De esta forma, el comprador y el comercio pueden saber si el pago fue confirmado sin depender únicamente de mensajes o capturas de pantalla. Además, el sistema guarda un historial de operaciones y cuenta con medidas para evitar registros duplicados cuando se vuelve a intentar un pago o se presentan problemas de conexión.

La idea es facilitar el uso de los pagos digitales en negocios que ya atienden a sus clientes por WhatsApp, ofreciendo una forma sencilla de cobrar con CoDi y comprobar que el pago se recibió.

## Planteamiento del problema y objetivos

Los negocios que reciben pedidos por chat necesitan saber qué pago corresponde a cada pedido y si ya se realizó. En lugar de depender únicamente de capturas de pantalla, ALInstante reúne en una misma operación el concepto, el importe, el enlace y la confirmación del pago.

**Objetivo general:** facilitar los cobros CoDi por WhatsApp y permitir que el comercio compruebe su confirmación mediante Pey.

**Objetivos específicos:** generar un enlace para cada cobro, simplificar el proceso para el comprador, guardar las referencias de pago, evitar solicitudes simultáneas y ofrecer al comercio un historial fácil de consultar.

El proyecto está dirigido principalmente a tiendas, negocios de comida y prestadores de servicios. Se espera que les ayude a dedicar menos tiempo al seguimiento manual de los pagos y a tener mayor claridad sobre sus cobros. Por el momento, no se cuenta con mediciones verificadas sobre la adopción del sistema ni el tiempo ahorrado.

ALInstante es un proyecto independiente que utiliza servicios de otras empresas. No es una aplicación oficial de Pey ni del Banco de México, tampoco guarda el dinero de los usuarios ni busca sustituir al banco.

## Tecnologías

| Tecnología | Función |
| :---- | :---- |
| Next.js 16 / React 19 | Aplicación web, rutas, componentes y acciones de servidor |
| TypeScript / Tailwind CSS 4 | Tipado y presentación |
| Supabase Auth / PostgreSQL | Identidad, persistencia y transacciones |
| Pey / CoDi | Solicitudes de cobro y confirmación |
| Standard Webhooks | Validación criptográfica de eventos |
| WhatsApp | Distribución de enlaces por chat |
| OpenNext / Wrangler / Cloudflare Workers | Infraestructura prevista |
| Node.js 24 / PGlite / GitHub Actions | Desarrollo, pruebas e integración continua |

3\. Arquitectura visual

```mermaid
flowchart LR
  M[Comercio] --> W[Aplicación Next.js]
  M --> WA[WhatsApp]
  WA --> C[Comprador]
  C --> W
  W --> S[Supabase Auth y Postgres]
  W --> P[Pey]
  P --> B[Banco compatible con CoDi]
  B --> P
  P -->|Webhook firmado| W
  W -->|Consulta de estado| M
  W -->|Consulta de estado| C
```

&nbsp;

El servidor se encarga de las operaciones que requieren permisos especiales. El comprador puede abrir su enlace de pago sin crear una cuenta. Para mostrar los cambios, la aplicación consulta periódicamente el estado guardado del cobro, en lugar de utilizar una conexión WebSocket.

## Arquitectura y archivos

| Archivo o ruta | Responsabilidad |
| :---- | :---- |
| `app/page.tsx`, `app/como-funciona/`, `app/ayuda/` | Presentación y explicación |
| `app/login/`, `app/registro/`, `app/auth/confirmar/` | Autenticación y alta |
| `app/actions.ts` | Autenticación, registro, creación y cancelación de cobros |
| `app/panel/` | Gestión, historial y detalle |
| `app/pagar/[token]/` | Checkout público |
| `app/api/pago/[token]/route.ts` | Solicitud y consulta de pago |
| `app/api/pey/route.ts` | Recepción de confirmaciones |
| `lib/server.ts`, `lib/payment.ts` | Acceso a datos y validaciones |
| `supabase/migrations/001_init.sql` | Modelo inicial y funciones de pago |
| `supabase/migrations/002_register_merchant.sql` | Alta de comercio |
| `supabase/migrations/003_cancel_charge.sql` | Cancelación y protección de reclamos |
| `app/demo/`, `lib/demo.ts` | Simulación local aislada |
| `.github/workflows/ci.yml`, `DEPLOY.md` | CI y procedimiento de despliegue |
| `tests/payments.test.mjs` | Pruebas automatizadas |
| `wrangler.jsonc`, `open-next.config.ts` | Despliegue |

Flujo funcional

```mermaid
flowchart TD
 A[Comercio registra cuenta] --> B[Confirma correo y registra comercio]
 B --> C[Cuenta receptora Pey vinculada]
 C --> D[Genera cobro en panel]
 D --> E[Comparte enlace por WhatsApp]
 E --> F[Comprador abre checkout]
 F --> G[Servidor solicita CoDi a Pey]
 G --> H[Comprador autoriza en banco]
 H --> I[Pey confirma al servidor]
 I --> J[Supabase actualiza estado]
 J --> K[Panel y checkout muestran confirmación]
```

&nbsp;

## Arquitectura de datos y contratos técnicos

| Entidad | Función |
| :---- | :---- |
| merchants | Comercio y cuenta receptora Pey asociada |
| members | Relación entre usuario autenticado y comercio |
| charges | Token, importe en centavos, concepto, teléfono, estado derivado, referencia y fechas de pago/cancelación |
| attempts | Intentos de solicitud, cuenta receptora, identificador Pey, vigencia y estado |
| payment\_events | Identificadores de eventos procesados para deduplicación |

&nbsp;

Según la documentación del repositorio, las cinco tablas utilizan RLS, un mecanismo que controla el acceso a los datos. Las funciones RPC (funciones de la base de datos que se llaman desde la aplicación) con permisos especiales se ejecutan desde el servidor. `register_merchant` evita que se creen comercios duplicados para un mismo usuario; `claim_payment` protege el cobro para que no haya dos intentos activos al mismo tiempo; `confirm_payment` comprueba que los datos coincidan y guarda la referencia del pago; y `cancel_charge` verifica que el cobro pertenezca al comercio y que pueda cancelarse, dentro de una misma operación de base de datos. La migración 003 añade `cancelled_at` para registrar la cancelación e impedir que se soliciten nuevos pagos de un cobro cancelado.

### API y estados

- GET `/api/pago/[token]`: comprueba que el identificador del enlace sea válido y consulta el estado y la referencia del cobro. Las respuestas normales incluyen `Cache-Control: no-store` para evitar que se reutilice información desactualizada. No muestran el teléfono ni las credenciales.  
- POST de la misma ruta: revisa el estado del cobro y la cuenta receptora, reserva un intento y envía la solicitud CoDi a Pey (`/codi/pn`). La solicitud tiene una vigencia configurada de seis minutos, con dos minutos adicionales de margen para comprobar su resultado. Si un intento anterior venció, consulta `/transaction/{id}` y verifica el identificador, el tipo de operación, la moneda y el importe antes de actualizar su estado. Si el resultado no es claro, conserva el bloqueo para evitar duplicados; esto no significa que el pago haya sido rechazado.  
- POST `/api/pey`: comprueba la autenticidad del mensaje original mediante Standard Webhooks. Acepta el evento `codi.pn.payment_received` y revisa su identificador, intento, cuenta, importe y fecha antes de llamar a `confirm_payment`. Si la firma no es válida, responde con el código 401. El funcionamiento real del proveedor y su política de reintentos aún no se han comprobado en esta revisión.  
- Estados visibles: `pending` (pendiente), `waiting` (por autorizar), `paid` (pagado), `expired` (vencido), `failed` (error), `cancelled` (cancelado) y `unconfigured` (cuenta sin configurar). `uncertain` indica que el resultado no está claro. El estado interno `sending` se muestra como una espera incierta. Si el pago está confirmado, ese estado tiene prioridad. Una solicitud vencida no se libera sin comprobar primero su resultado.  
- Validación de importes: el sistema trabaja internamente con centavos enteros para evitar errores de cálculo. Por ejemplo, 80 pesos se guardan como 8000 centavos, pero siguen representando 80 pesos. Las pruebas abarcan importes desde 0.01 hasta 1,000,000 MXN, que son los límites del código y no necesariamente los de los bancos. El teléfono debe tener diez dígitos, el concepto admite hasta 40 caracteres y el nombre del comercio hasta 80.

### Modo demostración

Las rutas `/demo` y `/demo/pagar/[token]` utilizan `lib/demo.ts` y guardan la información en el navegador mediante localStorage, con la clave `alinstante_demo_charges_v1`. La demostración incluye cobros ficticios, creación de enlaces, cambios de estado, cancelaciones y referencias `DEMO-CODI-...`. Guarda hasta 30 registros y no se conecta con servicios financieros ni con Supabase. Los datos pertenecen al navegador y al origen de la aplicación, por lo que no se comparten entre teléfonos ni perfiles. Los tickets son simulados. Todavía falta comprobar la sincronización entre pestañas, el reinicio de los datos y el comportamiento cuando el almacenamiento no está disponible. La demostración no comprueba que la integración real funcione.

### Pruebas y CI

El archivo `tests/payments.test.mjs` contiene seis pruebas que revisan los importes en centavos y sus límites, la prevención de intentos simultáneos, la vigencia y la confirmación sin duplicados, el registro de comercios, la cancelación y los permisos, la verificación de firmas con Standard Webhooks y los cambios de estado de la demo. La prueba de firmas revisa la biblioteca, no el recorrido completo de una petición HTTP. PGlite permite aplicar las tres migraciones en una base de datos local. La integración continua (CI) utiliza Node 24 y ejecuta `npm ci`, typecheck, test y build:worker cuando se envían cambios a main o se abre una solicitud de incorporación de cambios (pull request). No se cuenta con evidencia del resultado de la ejecución más reciente de CI.

### Despliegue y dependencias externas

El archivo `DEPLOY.md` explica las tres migraciones de la base de datos, las reglas de acceso RLS, la columna `cancelled_at`, las cuatro funciones RPC y la configuración del inicio de sesión. Se tiene previsto publicar la aplicación mediante Cloudflare Workers Builds desde la rama `main`, utilizando OpenNext y Wrangler. Las credenciales privadas se mantienen en el servidor y el acceso público utiliza HTTPS. La configuración de los servicios externos y la validación financiera corresponden a un operador adulto autorizado y aún no están comprobadas.

## Diseño y experiencia de usuario

- La interfaz combina azul marino y azul de marca con blanco, crema, verde y gris claros. Utiliza Plus Jakarta Sans para los títulos y Manrope para los textos y controles. Las fuentes se incluyen en el proyecto.  
- La cabecera distingue la acción principal de la secundaria para facilitar la navegación. WhatsApp conserva su logo y su color verde \#25D366.  
- Los logos de Pey, CoDi y Banco de México aparecen en negro sobre un fondo gris claro translúcido y se desplazan de forma continua. La animación puede pausarse y respeta la preferencia de movimiento reducido.  
- La portada incluye una fotografía generada con IA, animaciones que aparecen al desplazarse por la página y cambios de estado animados.  
- Para el diseño se consultaron las guías de Frontend Design, Vercel y Emil Kowalski. El reconocimiento a Animated Content de React Bits se encuentra en `licenses/`.

### Contrato funcional del panel

- Al crear un cobro, la aplicación lleva al usuario a `/panel?nuevo=TOKEN` y abre una ventana con el enlace, el importe, el estado y el botón de WhatsApp. Cada cobro cuenta también con la opción Ver detalle.  
- La ventana consulta el estado del cobro de manera periódica. Mientras el enlace está listo, el logo se arma y gira junto al mensaje “Enlace de pago listo”. El ticket con efecto de impresión debe aparecer únicamente tras una confirmación válida, tanto en el panel del comercio como en la página del comprador.  
- El historial incluye los filtros Todos, Pendientes, Por autorizar, Pagados, Cancelados y Vencidos / Error. Las cantidades corresponden a los últimos 30 cobros. También permite buscar por concepto o teléfono y ordenar por fecha reciente o por importe, de menor a mayor o de mayor a menor. El naranja identifica los pendientes, el verde los pagados y el rojo los errores y cancelados. Los cancelados cuentan como incidencias en el resumen, aunque tienen su propio filtro. Desde Ver detalle se puede cancelar un cobro únicamente si no está pagado ni tiene intentos `sending` o `waiting` (en envío o espera). Cancelar un cobro no significa devolver dinero.

## Modelo relacional

```mermaid
erDiagram
  MERCHANTS ||--o{ MEMBERS : agrupa
  MERCHANTS ||--o{ CHARGES : genera
  CHARGES ||--o{ ATTEMPTS : registra
  ATTEMPTS ||--o{ PAYMENT_EVENTS : confirma
```

&nbsp;

El diagrama muestra cómo se relacionan las principales entidades de la base de datos. No incluye todas las reglas y restricciones definidas en SQL.

## Actualización de interfaz

La estructura general de la página incorpora `SiteNav` para la navegación y `PageTransition` para las transiciones entre pantallas. El menú incluye Cómo funciona, Ayuda, Demo e Iniciar sesión, e identifica la sección activa mediante `aria-current`. El componente `PasswordField` permite mostrar u ocultar la contraseña y conserva los atributos de autocompletado y longitud. El panel muestra cuatro indicadores: Cobrado, Por cobrar, Por autorizar e Incidencias y cancelados. Sus importes y cantidades corresponden a los últimos 30 registros. El historial permite buscar, filtrar, ordenar y limpiar los filtros. Cada fila muestra la fecha y los últimos cuatro dígitos del celular, aunque la búsqueda utiliza el número completo almacenado en los elementos del panel.

## Validación y evidencia

| Prueba | Cobertura |
| :---- | :---- |
| Importes | Centavos exactos y límites de entrada |
| Reclamo y confirmación | Concurrencia, vigencia, reconciliación e idempotencia |
| Registro | Alta transaccional y permisos |
| Cancelación | Propiedad, estados activos, pagos y permisos |
| Firma | Verificación y rechazo de alteraciones mediante Standard Webhooks |
| Demo | Datos sintéticos y transiciones de estado |

El archivo `CONTEXTO.md` reporta seis pruebas aprobadas, así como resultados satisfactorios en la revisión de tipos, la compilación para Cloudflare Workers y `git diff --check`. Estos resultados provienen del repositorio; no corresponden a una nueva ejecución independiente de la versión indicada en este documento. Por el momento, no se cuenta con evidencia de un pago real, una publicación pública de la aplicación, la aplicación de las migraciones en la base de datos remota ni una ejecución reciente y exitosa de CI.

## Instrucciones de prueba

El modo demostración permite conocer la aplicación sin crear una cuenta ni utilizar dinero real. En una instancia disponible de ALInstante, se puede abrir `/demo`, consultar los cobros de ejemplo, crear un cobro con datos ficticios y abrir su enlace en el mismo navegador para seguir la simulación hasta el ticket. El historial refleja los cambios guardados localmente. También se puede cancelar un cobro que no esté pagado ni tenga una solicitud activa y comprobar que su enlace ya no admite pagos simulados. Los datos de la demo no se comparten entre dispositivos.

La comprobación del funcionamiento en producción corresponde al integrante adulto autorizado y requiere que la infraestructura y la cuenta receptora estén configuradas. La evidencia debe mostrar una solicitud CoDi generada mediante Pey, la autorización bancaria, una confirmación válida y la actualización de las pantallas del comprador y del comercio. Un ticket simulado no demuestra que se haya realizado un pago bancario.

## Declaración de tecnologías y materiales de terceros

El proyecto utiliza Next.js, React, TypeScript, Tailwind CSS, Supabase, Standard Webhooks, OpenNext, Wrangler, PGlite, GitHub Actions, Pey, WhatsApp y Cloudflare. El repositorio incluye las licencias de las fuentes DM Sans, Instrument Serif, Manrope y Plus Jakarta Sans, así como el reconocimiento a React Bits por Animated Content. Según la documentación del proyecto, el emblema y la fotografía de portada se generaron con herramientas de IA. Las marcas que aparecen en la aplicación identifican las tecnologías utilizadas y no significan que dichas instituciones respalden el proyecto.

Los archivos consultados no permiten confirmar la fecha de creación de todos los componentes propios, si existía trabajo previo al periodo de construcción ni quiénes integran la lista definitiva del equipo.

## Correspondencia con las bases

La siguiente información se basa en las secciones 6, 9, 10 y 11 de las reglas oficiales, actualizadas el 4 de noviembre de 2026:

| Elemento | Estado documental |
| :---- | :---- |
| Nombre y descripción (hasta 500 palabras) | Incluidos |
| Demo pública funcional | URL productiva no acreditada |
| Video (hasta 3 minutos) | Enlace no aportado |
| Integración CoDi/Pey productiva | Código presente; evidencia real no aportada |
| Fuentes (opcionales) | Repositorio identificado |
| Declaración de terceros | Tecnologías identificadas; trabajo previo sin confirmar |
| Instrucciones de prueba (hasta 1000 palabras) | Incluidas |
| Integrantes | Lista definitiva no aportada |

Los criterios de evaluación son la integración de CoDi y Pey (30 %), el impacto (25 %), la ejecución técnica (15 %), el diseño y la experiencia de usuario (15 %) y la originalidad (15 %). La fecha límite de entrega es el 15 de diciembre de 2026 a las 23:59, hora de Ciudad de México. El anexo técnico complementa la entrega, pero no sustituye los elementos obligatorios del portal.

## Anexo técnico — fragmentos de código comentados

En los siguientes bloques se presentan fragmentos del código consultado, acompañados de comentarios que explican qué hace cada instrucción. Los comentarios forman parte de esta documentación y no cambian el funcionamiento del código original. Los fragmentos pertenecen a archivos más amplios; se omiten líneas vacías y se explican las instrucciones relevantes, incluso cuando una expresión continúa en varias líneas.

### A. Validación de importes y tokens

Fuente: [`lib/payment.ts`](https://github.com/jorgesm03047-code/Hack/blob/main/lib/payment.ts).

```ts
// Declara una función que comprueba el formato del identificador.
export const isToken = (value: string) =>
  /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(value); // Comprueba el patrón UUID, sin verificar existencia.

export function parseCents(value: string) { // Recibe el importe como texto.
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(value)) return null; // Rechaza formatos y decimales inválidos.
  const [whole, decimals = ""] = value.split("."); // Separa pesos y parte decimal.
  const cents = Number(whole) * 100 + Number(decimals.padEnd(2, "0")); // Convierte a centavos enteros.
  return cents > 0 && cents <= 100_000_000 ? cents : null; // Aplica los límites definidos por la aplicación.
}
export const money = (cents: number) => // Recibe centavos para su presentación.
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(cents / 100); // Formatea en pesos mexicanos.
```

### B. Inicio de sesión

Fuente: [`app/actions.ts`](https://github.com/jorgesm03047-code/Hack/blob/main/app/actions.ts).

```ts
const isEmail = (value: string) => value.length > 3 && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value); // Comprueba longitud y estructura básica del correo.

export async function login(form: FormData) { // Procesa el formulario de acceso en el servidor.
  const email = String(form.get("email") ?? "").trim().toLowerCase(); // Normaliza el correo.
  const password = String(form.get("password") ?? ""); // Recupera la contraseña sin modificarla.
  const onboarding = form.get("next") === "registro"; // Identifica si el acceso continúa el alta.
  const failPath = onboarding ? "/login?error=1&next=registro" : "/login?error=1"; // Conserva el contexto al fallar.
  if (!isEmail(email) || !password || password.length > 128) redirect(failPath); // Rechaza entradas inválidas.
  let signInError = false; // Inicializa el indicador de fallo.
  try { // Controla errores del proveedor de autenticación.
    const client = await auth(); // Obtiene el cliente Supabase del servidor.
    const { error } = await client.auth.signInWithPassword({ email, password }); // Solicita autenticación.
    signInError = Boolean(error); // Convierte el resultado en un indicador booleano.
  } catch { // Captura una excepción durante la autenticación.
    signInError = true; // Registra el fallo sin exponer detalles internos.
  }
  if (signInError) redirect(failPath); // Regresa al formulario cuando falla.
  redirect(onboarding || !(await merchant()) ? "/registro" : "/panel"); // Elige alta o panel según el contexto.
}
```

### C. Alta transaccional de comercio

Fuente: [`supabase/migrations/002_register_merchant.sql`](https://github.com/jorgesm03047-code/Hack/blob/main/supabase/migrations/002_register_merchant.sql).

```sql
create function public.register_merchant(p_user_id uuid, p_name text) -- Define la operación con usuario y nombre.
returns uuid -- Devuelve el identificador del comercio.
language plpgsql -- Utiliza el lenguaje procedural de PostgreSQL.
set search_path = public -- Fija el esquema de búsqueda.
as $$
declare
  commerce_id uuid; -- Almacena el identificador resultante.
begin
  if p_name is null or char_length(btrim(p_name)) not between 1 and 80 then -- Valida el nombre.
    raise exception 'Invalid merchant name'; -- Interrumpe el alta inválida.
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0)); -- Serializa altas del mismo usuario.
  select merchant_id into commerce_id from members where user_id = p_user_id; -- Busca una asociación existente.
  if found then -- Comprueba si ya está registrado.
    return commerce_id; -- Reutiliza el comercio y evita duplicarlo.
  end if;
  insert into merchants(name, pey_account_id) -- Inserta el comercio sin cuenta Pey vinculada.
    values(btrim(p_name), '') returning id into commerce_id; -- Recupera su UUID.
  insert into members(user_id, merchant_id) values(p_user_id, commerce_id); -- Vincula usuario y comercio.
  return commerce_id; -- Devuelve el nuevo identificador.
end;
$$;
revoke all on function public.register_merchant(uuid, text) from public, anon, authenticated; -- Retira acceso directo de roles ordinarios.
grant execute on function public.register_merchant(uuid, text) to service_role; -- Reserva la operación al servidor privilegiado.
```

### D. Creación del cobro

Fuente: [`app/actions.ts`](https://github.com/jorgesm03047-code/Hack/blob/main/app/actions.ts).

```ts
export async function createCharge(form: FormData) { // Recibe la información del formulario del panel.
  const m = await merchant(); // Identifica el comercio de la sesión.
  if (!m) redirect("/"); // Impide crear cobros sin comercio autenticado.
  const cents = parseCents(String(form.get("amount") ?? "").trim()); // Valida y convierte el importe.
  const phone = String(form.get("phone") ?? "").replace(/[\s()-]/g, ""); // Normaliza el teléfono.
  const concept = String(form.get("concept") ?? "").trim(); // Limpia el concepto.
  if (!cents || !/^\d{10}$/.test(phone) || !concept || concept.length > 40) redirect("/panel?error=datos"); // Rechaza datos incorrectos.
  const { data, error } = await db() // Obtiene el cliente de datos del servidor.
    .from("charges") // Selecciona la tabla de cobros.
    .insert({ merchant_id: m.merchant_id, cents, phone, concept }) // Asocia el cobro al comercio autenticado.
    .select("token") // Solicita el token generado.
    .single(); // Espera un único registro.
  if (error) redirect("/panel?error=guardar"); // Informa de un fallo de persistencia.
  redirect(`/panel?nuevo=${data.token}`); // Abre el detalle del cobro recién creado.
}
```

### E. Enlace compartido e indicadores

Fuente: [`app/panel/page.tsx`](https://github.com/jorgesm03047-code/Hack/blob/main/app/panel/page.tsx). Fragmentos dentro del componente Panel.

```ts
const paidRows = rows.filter((c) => c.state === "paid"); // Selecciona cobros confirmados.
const openRows = rows.filter((c) => c.state === "pending" || c.state === "waiting"); // Selecciona cobros abiertos.
const waitingCount = rows.filter((c) => c.state === "waiting").length; // Cuenta solicitudes esperando autorización.
const issuesCount = rows.filter((c) => ["expired", "failed", "cancelled"].includes(c.state)).length; // Cuenta incidencias y cancelados.
const paidCents = paidRows.reduce((total, c) => total + c.cents, 0); // Suma los importes confirmados.
const openCents = openRows.reduce((total, c) => total + c.cents, 0); // Suma los importes abiertos.
```

&nbsp;

```ts
const url = new URL(`/pagar/${c.token}`, env("APP_ORIGIN")).href; // Construye el enlace público del cobro.
const whatsapp = `https://wa.me/52${c.phone}?text=${encodeURIComponent( // Prepara la conversación y codifica el mensaje.
  `Tu cobro de ${name} por ${money(c.cents)} MXN (${c.concept}). Paga con CoDi: ${url}` // Incluye comercio, importe, concepto y enlace.
)}`; // Finaliza la URL de WhatsApp.
```

### F. Consulta de estado y confirmación en la interfaz

Fuente: [`app/api/pago/[token]/route.ts`](https://github.com/jorgesm03047-code/Hack/blob/main/app/api/pago/%5Btoken%5D/route.ts).

```ts
export async function GET(_req: Request, context: Context) { // Atiende consultas públicas sobre un cobro.
  const { token } = await context.params; // Obtiene su identificador desde la ruta.
  if (!isToken(token)) return Response.json({}, { status: 404 }); // Rechaza un identificador mal formado.
  try { // Controla los errores de consulta.
    const c = await charge(token); // Busca el cobro en la base.
    if (!c) return Response.json({}, { status: 404 }); // Devuelve 404 si no existe.
    const snapshot = await attemptSnapshot(c.id, c.paid_at, c.cancelled_at); // Calcula el estado a partir de los intentos y fechas.
    return Response.json( // Construye una respuesta pública limitada.
      {
        state: snapshot.state === "pending" && !receiverReady(c.merchants) ? "unconfigured" : snapshot.state, // Indica si falta configurar al receptor.
        reference: c.reference, // Devuelve la referencia persistida.
        ...(snapshot.uncertain ? { uncertain: true } : {}), // Informa de incertidumbre cuando procede.
      },
      { headers: { "Cache-Control": "no-store" } } // Evita reutilizar un estado desactualizado.
    );
  } catch { // Captura fallos internos de consulta.
    return Response.json({}, { status: 503 }); // Informa indisponibilidad temporal.
  }
}
```

La operación POST de esta misma ruta localiza el cobro, revisa si ya terminó o fue cancelado, comprueba el resultado de los intentos vencidos y reserva un único intento antes de solicitar CoDi a Pey. Si el resultado no es claro, el intento permanece bloqueado para evitar duplicados. La validación de la integración real corresponde al operador adulto autorizado.

### G. Webhook firmado

Fuente: [`app/api/pey/route.ts`](https://github.com/jorgesm03047-code/Hack/blob/main/app/api/pey/route.ts). Fragmento de verificación inicial.

```ts
const secret = process.env.PEY_WEBHOOK_SECRET; // Obtiene el secreto desde el servidor.
if (!secret) return new Response(null, { status: 503 }); // No procesa eventos si falta configuración.
const raw = await req.text(); // Conserva el cuerpo original para verificar su firma.
let event; // Reserva la variable que contendrá el evento autenticado.
try { // Inicia la validación criptográfica.
  event = new Webhook(secret).verify(raw, Object.fromEntries(req.headers)) as { // Verifica contenido y encabezados.
    type: string; amount: number; transactionId: string; bankAccountId: string; datePaid: number; // Define los campos esperados.
    numRef?: string; metadata?: {externalMetadata?: {attemptId?: string}; trackingKey?: string}; // Describe referencias y metadatos opcionales.
  };
} catch { // Intercepta errores de firma.
  return new Response(null, {status:401}); // Rechaza eventos no autenticados.
}
if (event?.type !== "codi.pn.payment_received") return new Response(null, {status:204}); // Omite eventos de otros tipos.
const eventId = req.headers.get("webhook-id"); // Obtiene el identificador único para deduplicación.
const attempt = event.metadata?.externalMetadata?.attemptId; // Relaciona el evento con su intento.
const cents = typeof event.amount === "number" && Number.isFinite(event.amount) // Comprueba que el importe sea un número finito.
  ? Math.round(event.amount * 100) // Normaliza el valor a centavos.
  : NaN; // Representa un importe inválido para su rechazo posterior.
```

El resto del módulo revisa los identificadores, el importe y la fecha, y utiliza `confirm_payment` para actualizar el pago en la base de datos dentro de una misma operación. La respuesta HTTP indica si la confirmación fue aceptada, si los datos no coinciden o si el servicio no está disponible. Verificar la firma del mensaje no es suficiente: también se debe comprobar que los datos correspondan al cobro.

### H. Cancelación segura

Fuente: [`supabase/migrations/003_cancel_charge.sql`](https://github.com/jorgesm03047-code/Hack/blob/main/supabase/migrations/003_cancel_charge.sql).

```sql
create or replace function public.cancel_charge(p_merchant_id uuid, p_token uuid) returns text -- Define la operación y el resultado textual.
language plpgsql set search_path = public as $$ -- Fija el lenguaje y esquema.
declare c charges; -- Almacena la fila del cobro.
begin
  select * into c from charges where token = p_token and merchant_id = p_merchant_id for update; -- Verifica propiedad y bloquea la fila.
  if not found then return 'not_found'; end if; -- Rechaza cobros inexistentes o ajenos.
  if c.paid_at is not null or exists (select 1 from attempts where charge_id = c.id and state = 'paid') then -- Detecta un pago confirmado.
    return 'paid'; -- Impide cancelar después de pagar.
  end if;
  if c.cancelled_at is not null then -- Comprueba si ya se canceló.
    return 'cancelled'; -- Devuelve el mismo resultado sin duplicar cambios.
  end if;
  if exists (select 1 from attempts where charge_id = c.id and state in ('sending', 'waiting')) then -- Detecta solicitudes activas.
    return 'in_progress'; -- Impide cancelar durante una solicitud.
  end if;
  update charges set cancelled_at = now() where id = c.id; -- Persiste la fecha de cancelación.
  return 'cancelled'; -- Confirma el resultado de la operación.
end;
$$;
```

### I. Modo demostración y protección de estados

Fuente: [`lib/demo.ts`](https://github.com/jorgesm03047-code/Hack/blob/main/lib/demo.ts). Fragmento de `transitionDemoCharge`.

```ts
const index = charges.findIndex((c) => c.token === token); // Localiza el cobro simulado.
if (index === -1) return { charges, updated: null, error: "not_found" }; // Rechaza un enlace desconocido.
const current = charges[index]; // Recupera el registro actual.
if (current.state === "paid") { // Comprueba si ya se simuló el pago.
  return { charges, updated: current }; // Conserva el estado final.
}
if (nextState === "cancelled") { // Identifica una solicitud de cancelación simulada.
  if (current.state === "waiting") { // Comprueba si hay una solicitud simulada activa.
    return { charges, updated: null, error: "in_progress" }; // Bloquea la cancelación.
  }
}
if (current.state === "cancelled" && nextState !== "cancelled") { // Detecta cambios sobre cobros cancelados.
  return { charges, updated: current, error: "cancelled" }; // Conserva el estado cancelado.
}
```

### J. Actualización periódica del panel

Fuente: [`app/panel/tools.tsx`](https://github.com/jorgesm03047-code/Hack/blob/main/app/panel/tools.tsx).

```ts
export function Refresh() { // Define un componente sin interfaz visible.
  const router = useRouter(); // Obtiene el controlador de navegación.
  useEffect(()=>{ // Configura la actualización al montar el componente.
    const timer=setInterval(()=>{if(document.visibilityState==="visible") router.refresh()},5000); // Actualiza cada cinco segundos si la página está visible.
    return ()=>clearInterval(timer); // Elimina el temporizador al desmontar.
  },[router]); // Vincula el efecto al controlador.
  return null; // No renderiza contenido propio.
}
```

### K. Navegación y accesibilidad

Fuente: [`app/ui/site-nav.tsx`](https://github.com/jorgesm03047-code/Hack/blob/main/app/ui/site-nav.tsx). Fragmento de `SiteNav`.

```tsx
const pathname = usePathname(); // Recupera la ruta activa.
const is = (href: string) => pathname === href || pathname.startsWith(`${href}/`); // Comprueba coincidencia exacta o de subruta.
```

&nbsp;

Fuente: [`app/ui/page-transition.tsx`](https://github.com/jorgesm03047-code/Hack/blob/main/app/ui/page-transition.tsx).

```tsx
export function PageTransition({ children }: { children: ReactNode }) { // Recibe el contenido de la ruta.
  const pathname = usePathname(); // Obtiene la ruta actual.
  return ( // Devuelve el contenedor de transición.
    <div key={pathname} className="page-stage">{/* La clave cambia al navegar; la clase permite el estilo de transición. */}
      {children}{/* Renderiza el contenido de la página. */}
    </div>
  );
}
```

&nbsp;

## Conclusiones

ALInstante reúne en una misma aplicación la creación, el envío y el seguimiento de cobros desde el celular. Su principal aportación es conectar un enlace compartido por chat con una solicitud CoDi y una confirmación de Pey. Para ello, guarda la información de cada cobro, evita intentos simultáneos, permite cancelaciones y contempla situaciones en las que el resultado de una solicitud no está claro. El modo demostración permite conocer la aplicación sin realizar operaciones financieras. Aunque se cuenta con una implementación documentada y pruebas locales reportadas, todavía es necesario comprobar su funcionamiento real en producción.

## Referencias

- Hackatón México. (2026, 4 de noviembre). *Reglas del Hackatón México*. [https\://hackatonmexico.com/reglas](https://hackatonmexico.com/reglas) (consulta: 9 de diciembre de 2026).  
- ALInstante. (2026). *Repositorio, README, CONTEXTO, DEPLOY, código fuente y pruebas*. [https\://github.com/jorgesm03047-code/Hack](https://github.com/jorgesm03047-code/Hack)  
- Pey. *Documentación del API*. [https\://docs.pey.mx/](https://docs.pey.mx/)  
- Pey. *Recursos de marca*. [https\://docs.pey.mx/brand-assets/](https://docs.pey.mx/brand-assets/)  
- CoDi. *Sitio oficial*. [https\://www\.codi.org.mx/](https://www.codi.org.mx/)