export function HomePhoto() {
  return <figure className="hero-photo home-photo">
    <div className="photo-frame">
      <img src="/mostrador-alinstante.webp" alt="Una panadera entrega un pedido en el mostrador" width="1280" height="854" fetchPriority="high" />
    </div>
    <figcaption className="payment-sticker"><span>CoDi</span><strong>Autoriza desde<br />tu banco.</strong><small>Recibe el enlace por WhatsApp</small></figcaption>
  </figure>;
}
