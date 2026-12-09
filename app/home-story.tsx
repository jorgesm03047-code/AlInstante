"use client";

import { useEffect, useRef, useState } from "react";
import { Reveal } from "./ui/reveal";

const scenes = [
  { key: "mensaje", title: "El pedido ya está en el chat.", copy: "Escribe el importe y el concepto en ALInstante. Comparte el enlace en la conversación donde tomaste el pedido." },
  { key: "solicitud", title: "El pago sigue en su banco.", copy: "Tu cliente abre el enlace, revisa a quién le paga y solicita el cobro CoDi. Después lo autoriza en la app de su banco." },
  { key: "confirmacion", title: "Los dos ven que quedó pagado.", copy: "Cuando llega la confirmación, aparece tanto en el enlace de tu cliente como en el panel de tu negocio." },
] as const;

type Scene = typeof scenes[number]["key"];

function SceneCard({ scene }: { scene: Scene }) {
  if (scene === "mensaje") {
    return <div className="story-card story-message">
      <div className="story-card-top"><span className="story-avatar">M</span><div><strong>Panadería Miga</strong><small>Conversación en WhatsApp</small></div></div>
      <div className="story-thread">
        <p>¡Tu pedido está listo!</p>
        <div className="story-bubble">
          <span>Te comparto el cobro.</span>
          <strong>Pedido de pan · $185.00</strong>
          <small>Enlace de cobro CoDi</small>
        </div>
      </div>
    </div>;
  }

  return <div className={`story-card story-ticket ${scene === "confirmacion" ? "story-paid" : ""}`}>
    <div className="story-card-top">
      {scene === "confirmacion" ? <span className="story-check"><i /></span> : <img src="/icon.png" width="29" height="27" alt="" />}
      <strong>{scene === "confirmacion" ? "Pago confirmado" : "Solicitud de cobro CoDi"}</strong>
    </div>
    <span className="story-money">$185.00 <small>MXN</small></span>
    <div className="story-ticket-detail"><span>Panadería Miga</span><span>Pedido de pan</span></div>
    <div className="story-ticket-status">{scene === "confirmacion" ? "Pagado en el panel y en el enlace" : "Por autorizar en tu app bancaria"}</div>
  </div>;
}

export function HomeStory() {
  const [active, setActive] = useState(0);
  const [enhanced, setEnhanced] = useState(false);
  const steps = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 840px) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    const update = () => {
      frame = 0;
      const articles = steps.current?.children;
      if (!articles?.length) return;
      const guide = window.innerHeight * 0.52;
      let closest = 0;
      let distance = Infinity;
      Array.from(articles).forEach((article, index) => {
        const rect = article.getBoundingClientRect();
        const offset = Math.abs(rect.top + rect.height / 2 - guide);
        if (offset < distance) {
          closest = index;
          distance = offset;
        }
      });
      setActive(closest);
    };
    const schedule = () => {
      if (media.matches && !frame) frame = window.requestAnimationFrame(update);
    };
    const resize = () => {
      setEnhanced(media.matches);
      schedule();
    };
    resize();
    media.addEventListener("change", resize);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      media.removeEventListener("change", resize);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return <section className="home-story" id="recorrido" aria-labelledby="home-story-title" data-scroll={enhanced}>
    <div className="wrap home-story-inner">
      <div className="section-intro story-intro">
        <h2 id="home-story-title">Un pedido, <em>hasta el pago.</em></h2>
        <p>Así se ve una compra cuando el cobro viaja en la misma conversación.</p>
      </div>
      <div className="story-layout">
        <div className="story-steps" ref={steps}>
          {scenes.map(({ key, title, copy }, index) => <article key={key} className="story-step" data-active={index === active}>
            <div><h3>{title}</h3><p>{copy}</p></div>
            <div className="story-inline" aria-hidden="true"><Reveal variant="rise"><SceneCard scene={key} /></Reveal></div>
          </article>)}
        </div>
        <div className="story-sticky" aria-hidden="true">
          <div className="story-display" data-scene={scenes[active].key}>
            {scenes.map(({ key }, index) => <div className="story-layer" key={key} data-shown={active === index}><SceneCard scene={key} /></div>)}
            <div className="story-meter">
              {scenes.map(({ key }, index) => <i key={key} data-shown={active === index} />)}
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>;
}
