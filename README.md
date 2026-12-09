# AlInstante

**Cobra por WhatsApp con CoDi® y recibe confirmación firmada al instante.**

**AlInstante** es una aplicación web desarrollada para **Hackatón México** pensada para restaurantes, tiendas, negocios locales y prestadores de servicios que venden por chat y necesitan una forma rápida, clara y verificable de cobrar sin depender de capturas de pantalla ni comisiones elevadas.

- **Aplicación en vivo:** https://alinstante.jorgesm03047.workers.dev
- **Modo demostración (sin registro):** https://alinstante.jorgesm03047.workers.dev/demo

---

## El problema

Miles de comercios en México atienden pedidos y reservaciones por WhatsApp, pero al momento de cobrar siguen enviando números de cuenta manualmente y pidiendo capturas de pantalla para comprobar si el dinero llegó. Ese proceso es lento, propenso a errores y dificulta llevar control de qué pedidos ya se pagaron.

## La solución

Con **AlInstante**, el comercio genera un enlace de cobro en segundos y lo comparte directo por WhatsApp con una tarjeta visual automática (logo, monto en MXN y concepto). El cliente abre el enlace desde su celular —sin registrarse—, solicita el pago CoDi® y lo autoriza en la app de su banco. Cuando **Pey** confirma la transacción mediante webhook firmado, el ticket y el historial se actualizan en tiempo real para ambas partes.

---

## Cómo funciona

1. **Crea el cobro:** ingresa el importe en pesos mexicanos (MXN), el concepto y el celular de 10 dígitos asociado a CoDi®.
2. **Comparte por WhatsApp:** envía el enlace con tarjeta visual PNG generada automáticamente (`900×900`) para vista previa inmediata en el chat.
3. **Autoriza en el banco:** el cliente abre el enlace sin crear cuenta, solicita el cobro CoDi® y confirma desde su app bancaria.
4. **Confirmación al instante:** ambos ven el comprobante animado con referencia bancaria y el cobro pasa automáticamente a **Pagado** en el historial.

---

## Funcionalidades destacadas

- **Panel de comercio (`/panel`):** métricas KPI en tiempo real (*Cobrado*, *Por cobrar*, *Por autorizar*, *Incidencias y cancelados*), búsqueda instantánea, ordenamiento, filtros por categoría y detalle con ticket animado.
- **Tarjeta visual para WhatsApp:** generación dinámica de imagen PNG por cobro con logo de AlInstante, comercio, monto y concepto, lista para vista previa automática (`og:image`) y compartir imagen directa.
- **Cancelación real y prevención de duplicados:** cancelación segura para cobros sin solicitud bancaria activa, bloqueo de intentos inciertos y reconciliación automática ante retrasos de red.
- **Modo demostración aislado (`/demo`):** experiencia interactiva completa sin registro, con datos locales en el navegador y pagos simulados que nunca llaman a Pey ni mueven dinero real.
- **Seguridad y cumplimiento en México:** cifrado HTTPS/TLS con HSTS, CSP, `X-Frame-Options: DENY`, aislamiento con Row Level Security (RLS), validación criptográfica con Standard Webhooks, y [Términos y Condiciones](https://alinstante.jorgesm03047.workers.dev/terminos) junto al [Aviso de Privacidad](https://alinstante.jorgesm03047.workers.dev/privacidad) alineados con LFPC, NMX-COE-001-SCFI-2018, NOM-151-SCFI-2016, Banxico CoDi® y la LFPDPPP vigente.

---

## Arquitectura y tecnología

- **Interfaz y servidor:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS y `next/og`.
- **Base de datos y autenticación:** Supabase Auth y PostgreSQL con Row Level Security (RLS).
- **Pagos CoDi®:** Integración con la API de Pey y verificación criptográfica mediante Standard Webhooks.
- **Infraestructura y automatización:** Cloudflare Workers (OpenNext) y CI en GitHub Actions.

---

## Créditos y licencias

Construido con Next.js, React, Tailwind CSS, Supabase, Standard Webhooks, OpenNext y Wrangler, integrando los servicios de Pey, WhatsApp y Cloudflare. Las licencias de tipografías y componentes de terceros se encuentran en `licenses/`.

Las marcas **Pey**, **CoDi®**, **SPEI®** y **Banco de México** pertenecen a sus respectivos titulares y se muestran únicamente con fines informativos sobre la tecnología utilizada.
