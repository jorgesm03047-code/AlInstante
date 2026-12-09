"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatedContent } from "./ui/animated-content";

const steps = [
  { label: "Crear el cobro", note: "El comercio agrega el total y el celular de su cliente." },
  { label: "Enviar por WhatsApp", note: "El cliente abre el enlace y solicita el pago CoDi." },
  { label: "Ver la confirmación", note: "El cliente autoriza en su banco y el comercio ve el pago confirmado." },
];

export default function Preview() {
  const [demo, setDemo] = useState({ step: 1, animate: false });

  const receipt = useRef<HTMLDivElement>(null);
  const focusReceipt = useRef(false);
  useEffect(() => {
    if (demo.step === 2 && focusReceipt.current) {
      receipt.current?.focus();
      focusReceipt.current = false;
    }
  }, [demo.step]);

  return <figure className="hero-demo" id="demo" aria-label="Demostración interactiva de un cobro">
    <figcaption>Sigue un cobro de ejemplo</figcaption>
    <div className="demo-controls">
      <div className="demo-switch" role="group" aria-label="Pasos del cobro">
        {steps.map(({ label }, index) => <button key={label} type="button" aria-pressed={demo.step === index} onClick={event => setDemo({ step: index, animate: event.detail > 0 })}>{label}</button>)}
      </div>
    </div>
    <div className="demo-stage">
      <div className="demo-slip" data-current={demo.step === 0}>
        <div className="slip-brand"><img src="/icon.png" width="26" height="24" alt="" /> Nuevo cobro</div>
        <p>Pedido de pan</p>
        <strong className="demo-amount">$185.00 <small>MXN</small></strong>
        <span className="demo-status"><i /> Enlace creado</span>
      </div>
      <div className="demo-chat" data-current={demo.step === 1}>
        <div className="chat-top"><span className="chat-avatar" aria-hidden="true">M</span><div><strong>Panadería Miga</strong><small>Cuenta de negocio</small></div><span className="chat-channel">WhatsApp</span></div>
        <div className="chat-thread">
          <div className="chat-day">Hoy</div>
          <div className="bubble incoming">Hola, ¿te puedo pagar el pedido por aquí?<time dateTime="10:41">10:41</time></div>
          <div className="bubble outgoing">
            ¡Claro! Aquí está el cobro.
            <button type="button" className="chat-link" onClick={event => {
              focusReceipt.current = true;
              if (demo.step === 2) {
                receipt.current?.focus();
                focusReceipt.current = false;
              } else {
                setDemo({ step: 2, animate: event.detail > 0 });
              }
            }}>
              <img src="/icon.png" alt="" width="25" height="24" />
              <span className="chat-link-copy"><strong>Pedido de pan</strong><span className="chat-link-amount">$185.00 <small>MXN</small></span><small>Abrir cobro de ejemplo</small></span>
              <b aria-hidden="true">↗</b>
            </button>
            <div className="chat-stamp"><time dateTime="10:42">10:42</time><span className="chat-read" aria-label="Leído" role="img"><i /><i /></span></div>
          </div>
        </div>
      </div>
      <div className="demo-bank" data-current={demo.step === 2} tabIndex={-1} ref={receipt}>
        <div className="slip-brand">Pago CoDi</div>
        <div className="bank-mark" aria-hidden="true"><span /></div>
        <strong>{demo.step === 2 ? "Pago confirmado" : "Por autorizar"}</strong>
        <p>Panadería Miga</p>
        <span className="bank-money">$185.00 MXN</span>
      </div>
    </div>
    <div className="demo-detail" role="status">
      <AnimatedContent key={demo.step} animate={demo.animate}><p>{steps[demo.step].note}</p></AnimatedContent>
    </div>
  </figure>;
}
