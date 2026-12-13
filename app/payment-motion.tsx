"use client";

import { useRef, useState } from "react";
import { useMotionVisibility } from "./ui/use-motion-visibility";

export function PaymentMotion() {
  const [paused, setPaused] = useState(false);
  const scene = useRef<HTMLDivElement>(null);

  useMotionVisibility(scene);

  return <div className="payment-motion" ref={scene} data-paused={paused}>
    <div className="motion-top"><span>Ejemplo de cobro</span><button type="button" aria-pressed={paused} onClick={() => setPaused(value => !value)}>{paused ? "Reanudar" : "Pausar"}</button></div>
    <div className="motion-order"><span>Pedido de pan</span><strong>$185.00 <small>MXN</small></strong></div>
    <div className="motion-route" aria-hidden="true"><span /></div>
    <div className="motion-send"><img src="/whatsapp.svg" width="23" height="23" alt="" /><strong>Enlace por WhatsApp</strong><span aria-hidden="true">↗</span></div>
    <div className="motion-route motion-route-last" aria-hidden="true"><span /></div>
    <div className="motion-paid"><span className="motion-check" aria-hidden="true">✓</span><strong>Pago confirmado</strong></div>
  </div>;
}
