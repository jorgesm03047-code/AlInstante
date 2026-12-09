<div align="center">

<img src=".github/assets/hero-banner.svg" alt="AlInstante — Cobra por WhatsApp con CoDi y confirma el pago al instante" width="100%" />

<br/>

<p>
  <a href="https://alinstante.jorgesm03047.workers.dev">
    <img src="https://img.shields.io/badge/Sitio_en_vivo-alinstante.workers.dev-1954cd?style=for-the-badge&logo=cloudflareworkers&logoColor=white" alt="Sitio en vivo" />
  </a>
  <a href="https://alinstante.jorgesm03047.workers.dev/demo">
    <img src="https://img.shields.io/badge/Probar_Demo-Sin_registro-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" alt="Probar Demo sin registro" />
  </a>
  <img src="https://img.shields.io/badge/Hackatón_México-2026-102a4a?style=for-the-badge" alt="Hackatón México" />
</p>

<p>
  <img src="https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/Supabase-3FCF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Cloudflare_Workers-F38020?style=flat-square&logo=cloudflareworkers&logoColor=white" alt="Cloudflare Workers" />
  <img src="https://img.shields.io/badge/CoDi®_%2B_Pey-1954cd?style=flat-square" alt="CoDi + Pey" />
</p>

<p>
  <strong>AlInstante</strong> permite a restaurantes, tiendas y negocios locales en México enviar cobros por WhatsApp con tarjeta visual automática, cobrar con <strong>CoDi®</strong> y recibir confirmación firmada en tiempo real — sin capturas de pantalla ni registros para el cliente.
</p>

</div>

---

## El problema que resolvemos

Miles de comercios en México cierran ventas y reservaciones por **WhatsApp**, pero al momento de cobrar siguen compartiendo CLABEs por texto y pidiendo **capturas de pantalla** para verificar si el pago llegó. Esto genera fricción, errores manuales, riesgo de comprobantes falsos y cero visibilidad de qué pedidos siguen pendientes.

## Qué hace AlInstante

1. **Crea el cobro en segundos:** el comercio ingresa importe en MXN, concepto y celular de 10 dígitos asociado a CoDi®.
2. **Comparte por WhatsApp con tarjeta visual automática:** cada enlace genera una tarjeta cuadrada PNG (`900×900`) con logo, comercio, monto y concepto para vista previa inmediata en WhatsApp.
3. **El cliente paga desde su banco (sin crear cuenta):** abre el enlace, pulsa *Solicitar pago CoDi* y autoriza la notificación en su app bancaria.
4. **Confirmación firmada al instante:** cuando **Pey** confirma la transacción mediante webhook criptográfico, el ticket animado y el historial se actualizan en tiempo real para comercio y cliente.

---

## Vista previa de la tarjeta generada para WhatsApp

Cada cobro genera dinámicamente su propia imagen PNG optimizada para WhatsApp (`og:image` + compartir imagen):

<div align="center">
  <img src="https://alinstante.jorgesm03047.workers.dev/api/tarjeta?m=Mesa%20Norte&a=%24420.00&c=Cuenta%20Mesa%204" alt="Tarjeta de cobro generada dinámicamente por AlInstante" width="300" />
</div>

---

## Flujo de un cobro en tiempo real

```mermaid
sequenceDiagram
    autonumber
    actor Comercio
    participant App as AlInstante (Cloudflare Workers)
    participant DB as Supabase (Postgres + RLS)
    actor Cliente
    participant Pey as Pey / CoDi® (Banxico)

    Comercio->>App: Crea cobro (monto, concepto, celular)
    App->>DB: Guarda cobro y genera token único
    Comercio->>Cliente: Envía enlace + tarjeta PNG por WhatsApp
    Cliente->>App: Abre /pagar/[token] (sin registrarse)
    Cliente->>App: Solicita pago CoDi®
    App->>Pey: POST /codi/pn (solicitud al celular)
    Pey-->>Cliente: Notificación CoDi® en app bancaria
    Cliente->>Pey: Autoriza transferencia en su banco
    Pey->>App: Webhook firmado (Standard Webhooks)
    App->>DB: Confirma pago de forma idempotente
    App-->>Comercio: Ticket animado + historial actualizado a Pagado
    App-->>Cliente: Comprobante confirmado con referencia bancaria
```

---

## Funcionalidades clave

| Área | Qué incluye |
| :--- | :--- |
| **Panel de comercio (`/panel`)** | Tarjetas KPI en vivo (*Cobrado*, *Por cobrar*, *Por autorizar*, *Incidencias y cancelados*), buscador por concepto o celular, ordenamiento por fecha/importe y 6 categorías con contador. |
| **Tarjeta PNG para WhatsApp** | Imagen cuadrada `900×900` (~34 KB) con logo oficial, marca, monto en MXN y concepto; aparece automáticamente al pegar el enlace en WhatsApp y se puede compartir como imagen directa. |
| **Cancelación real e idempotencia** | Cancelación conectada al backend solo para cobros sin solicitud bancaria activa; bloqueo automático de intentos inciertos y reconciliación con Pey para evitar cobros duplicados. |
| **Modo Demostración (`/demo`)** | Recorrido completo sin registro ni llamadas a Pey, con datos aislados por navegador (`localStorage`) y simulador de app bancaria para probar todos los estados. |
| **Seguridad HTTP y Datos** | CSP estricto, HSTS, `X-Frame-Options: DENY`, `nosniff`, `Cache-Control: no-store` en rutas sensibles, Row Level Security (RLS) en Postgres y firmas criptográficas Standard Webhooks. |
| **Cumplimiento en México** | Páginas integrales de [Términos y Condiciones](https://alinstante.jorgesm03047.workers.dev/terminos) y [Aviso de Privacidad](https://alinstante.jorgesm03047.workers.dev/privacidad) con consentimiento expreso (LFPC, NMX-COE-001-SCFI-2018, NOM-151-SCFI-2016, Banxico CoDi®, LRITF y LFPDPPP vigente / SABG). |

---

## Stack tecnológico

<div align="center">

| Capa | Tecnologías |
| :--- | :--- |
| **Frontend & Edge Runtime** | ![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white) ![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white) |
| **Base de datos & Auth** | ![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat-square&logo=supabase&logoColor=white) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL_RLS-4169E1?style=flat-square&logo=postgresql&logoColor=white) |
| **Pagos & Mensajería** | ![Pey](https://img.shields.io/badge/Pey_API-1954cd?style=flat-square) ![CoDi](https://img.shields.io/badge/CoDi®_Banxico-102a4a?style=flat-square) ![WhatsApp](https://img.shields.io/badge/WhatsApp-25D366?style=flat-square&logo=whatsapp&logoColor=white) ![Standard Webhooks](https://img.shields.io/badge/Standard_Webhooks-1e293b?style=flat-square) |
| **Infraestructura & CI** | ![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-F38020?style=flat-square&logo=cloudflareworkers&logoColor=white) ![OpenNext](https://img.shields.io/badge/OpenNext-0f172a?style=flat-square) ![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white) |

</div>

---

## Explorar ahora

- **Portada:** https://alinstante.jorgesm03047.workers.dev
- **Modo Demostración (sin registro):** https://alinstante.jorgesm03047.workers.dev/demo
- **Cómo funciona:** https://alinstante.jorgesm03047.workers.dev/como-funciona
- **Ayuda y requisitos:** https://alinstante.jorgesm03047.workers.dev/ayuda
- **Términos y Condiciones:** https://alinstante.jorgesm03047.workers.dev/terminos
- **Aviso de Privacidad:** https://alinstante.jorgesm03047.workers.dev/privacidad

---

## Créditos y licencias

Las licencias de tipografías y componentes de terceros se encuentran en [`licenses/`](licenses/). Las marcas **Pey**, **CoDi®**, **SPEI®**, **Banco de México** y **WhatsApp** pertenecen a sus respectivos titulares y se muestran únicamente con fines informativos sobre interoperabilidad tecnológica.
