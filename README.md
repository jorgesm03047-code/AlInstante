<div align="center">

<img src=".github/assets/hero-banner.svg" alt="ALInstante — Cobra por WhatsApp con CoDi y confirma el pago al instante" width="100%" />

<br/>
<br/>

<p>
  <a href="https://alinstante.jorgesm03047.workers.dev">
    <img src="https://img.shields.io/badge/Sitio_en_vivo-alinstante.workers.dev-1954cd?style=for-the-badge&logo=cloudflareworkers&logoColor=white" alt="Sitio en vivo" />
  </a>
  &nbsp;&nbsp;
  <a href="https://alinstante.jorgesm03047.workers.dev/login">
    <img src="https://img.shields.io/badge/Panel-Probar_CoDi_real-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" alt="Entrar al panel y probar CoDi real" />
  </a>
  &nbsp;&nbsp;
  <a href="https://youtu.be/pO5HbnPhfTM">
    <img src="https://img.shields.io/badge/Video_Demo-Pago_real_<1_min-FF0000?style=for-the-badge&logo=youtube&logoColor=white" alt="Video Demo en YouTube: pago real en menos de 1 minuto" />
  </a>
</p>

</div>

<p align="justify">
  <strong>AlInstante</strong> permite a restaurantes, tiendas y negocios locales en México enviar cobros por WhatsApp con tarjeta visual automática, cobrar con <strong>CoDi®</strong> y recibir confirmación firmada en tiempo real — sin capturas de pantalla ni registros para el cliente.
</p>

---

## El problema que resolvemos

<p align="justify">
  Miles de comercios en México cierran ventas y reservaciones por <strong>WhatsApp</strong>, pero al momento de cobrar siguen compartiendo CLABEs por texto y pidiendo <strong>capturas de pantalla</strong> para verificar si el pago llegó. Esto genera fricción, errores manuales, riesgo de comprobantes falsos y cero visibilidad de qué pedidos siguen pendientes.
</p>

## Qué hace AlInstante

1. **Crea el cobro en segundos:** el comercio ingresa importe en MXN, concepto y celular de 10 dígitos asociado a CoDi®.
2. **Comparte por WhatsApp con tarjeta visual automática:** cada enlace genera una tarjeta visual con logo, comercio, monto y concepto para vista previa inmediata en WhatsApp.
3. **El cliente paga desde su banco (sin crear cuenta):** abre el enlace, pulsa *Pagar con CoDi* y autoriza la notificación en su app bancaria.
4. **Confirmación firmada al instante:** cuando **Pey** confirma la transacción mediante webhook criptográfico, el ticket animado y el historial se actualizan en tiempo real para comercio y cliente.

---

## Funcionalidades clave

| Área | Qué incluye |
| :--- | :--- |
| **Panel de comercio (`/panel`)** | Tarjetas KPI en vivo (*Cobrado*, *Por cobrar*, *Por autorizar*, *Incidencias y cancelados*), buscador por concepto o celular, ordenamiento por fecha/importe y 6 categorías con contador. |
| **Tarjeta visual para WhatsApp** | Tarjeta automática con el logotipo de ALInstante, monto en MXN y concepto; aparece al pegar el enlace en WhatsApp y se puede compartir como imagen directa. |
| **Cancelación real e idempotencia** | Cancelación conectada al backend solo para cobros sin solicitud bancaria activa; bloqueo automático de intentos inciertos y reconciliación con Pey para evitar cobros duplicados. |
| **Acceso de evaluación** | Panel con credenciales del jurado y cobros CoDi reales limitados a $0.01 MXN en la cuenta de prueba habilitada en pey. |
| **Seguridad HTTP y Datos** | CSP estricto, HSTS, `X-Frame-Options: DENY`, `nosniff`, `Cache-Control: no-store` en rutas sensibles, Row Level Security (RLS) en Postgres y firmas criptográficas Standard Webhooks. |
| **Información para usuarios** | [Términos y Condiciones](https://alinstante.jorgesm03047.workers.dev/terminos) y [Aviso de Privacidad](https://alinstante.jorgesm03047.workers.dev/privacidad) para el acceso del jurado y los cobros de prueba. |

---

## Video de demostración (pago real en menos de 1 minuto)

<p align="justify">
  Mira el recorrido real completo en producción — desde crear el cobro y compartir la tarjeta en WhatsApp hasta autorizar la transferencia CoDi® en el banco y recibir el comprobante confirmado con clave de rastreo en <strong>56 segundos</strong>:
</p>

<div align="center">
  <a href="https://youtu.be/pO5HbnPhfTM">
    <img src=".github/assets/video-thumbnail.png" alt="Ver demo real de ALInstante en YouTube (0:56 · 1080p)" width="85%" />
  </a>
  <br/>
  <sub>Haz clic en la imagen para ver la demostración en <a href="https://youtu.be/pO5HbnPhfTM">YouTube (0:56 · 1080p)</a> · Copia directa en <a href="media/ALInstante-Demo-Final.mp4"><code>media/ALInstante-Demo-Final.mp4</code></a></sub>
</div>

---

## Stack tecnológico

### Frontend y Edge Runtime
<p>
  <img src="https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16" />&nbsp;&nbsp;
  <img src="https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />&nbsp;&nbsp;
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />&nbsp;&nbsp;
  <img src="https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
</p>

### Base de datos y Autenticación
<p>
  <img src="https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />&nbsp;&nbsp;
  <img src="https://img.shields.io/badge/PostgreSQL_RLS-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL RLS" />
</p>

### Pagos y Mensajería
<p>
  <img src="https://img.shields.io/badge/Pey_API-1954cd?style=for-the-badge" alt="Pey API" />&nbsp;&nbsp;
  <img src="https://img.shields.io/badge/CoDi®_Banxico-102a4a?style=for-the-badge" alt="CoDi Banxico" />&nbsp;&nbsp;
  <img src="https://img.shields.io/badge/WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" alt="WhatsApp" />&nbsp;&nbsp;
  <img src="https://img.shields.io/badge/Standard_Webhooks-1e293b?style=for-the-badge" alt="Standard Webhooks" />
</p>

### Infraestructura y CI
<p>
  <img src="https://img.shields.io/badge/Cloudflare_Workers-F38020?style=for-the-badge&logo=cloudflareworkers&logoColor=white" alt="Cloudflare Workers" />&nbsp;&nbsp;
  <img src="https://img.shields.io/badge/OpenNext-0f172a?style=for-the-badge" alt="OpenNext" />&nbsp;&nbsp;
  <img src="https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white" alt="GitHub Actions" />
</p>

---

## Explorar ahora

- **Portada:** https://alinstante.jorgesm03047.workers.dev
- **Panel para el jurado:** [inicia sesión](https://alinstante.jorgesm03047.workers.dev/login) con las credenciales de evaluación compartidas en el portal.
- **Cómo funciona:** https://alinstante.jorgesm03047.workers.dev/como-funciona
- **Ayuda y requisitos:** https://alinstante.jorgesm03047.workers.dev/ayuda
- **Términos y Condiciones:** https://alinstante.jorgesm03047.workers.dev/terminos
- **Aviso de Privacidad:** https://alinstante.jorgesm03047.workers.dev/privacidad

---

## Créditos y licencias

ALInstante es un proyecto independiente desarrollado para Hackatón México. Usa la API de pey para enviar solicitudes de pago con CoDi.

<p align="justify">
  Las licencias de tipografías y componentes de terceros se encuentran en <a href="licenses/"><code>licenses/</code></a>. Las marcas <strong>Pey</strong>, <strong>CoDi®</strong>, <strong>SPEI®</strong>, <strong>Banco de México</strong> y <strong>WhatsApp</strong> pertenecen a sus respectivos titulares y se muestran únicamente con fines informativos sobre interoperabilidad tecnológica.
  Consulta también el <a href="licenses/logotipos-bancarios.md">aviso de procedencia de los logotipos bancarios</a> de la sección de Ayuda.
</p>

---

## Colaboradores

- **Jorge David Santos Márquez**  
  Estudiante de Ingeniería en Ciencias de la Computación  
  Facultad de Ciencias de la Computación · Benemérita Universidad Autónoma de Puebla (BUAP)  
  Contacto: [sm202533214@alm.buap.mx](mailto:sm202533214@alm.buap.mx)

- **[Blanca Jazmin Del Carmen Pérez](https://github.com/JazminP399)**  
  Estudiante de Ingeniería en Tecnologías de la Información  
  Benemérita Universidad Autónoma de Puebla (BUAP)

<div align="center">
  <sub>Diciembre 2026</sub>
</div>
