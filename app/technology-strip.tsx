"use client";

import { useRef, useState } from "react";
import { useMotionVisibility } from "./ui/use-motion-visibility";

const technologies = [
  { name: "Pey", image: "pey.svg", width: 68 },
  { name: "CoDi", image: "codi.png", width: 60 },
  { name: "Banco de México", image: "banxico.png", width: 143 },
];

export default function TechnologyStrip() {
  const [paused, setPaused] = useState(false);
  const strip = useRef<HTMLElement>(null);

  useMotionVisibility(strip);

  return <section className="technology wrap" aria-label="Tecnología detrás del cobro" ref={strip} data-paused={paused}>
    <div className="technology-viewport">
      <div className="technology-track">
        {[false, true].map(duplicate => <ul key={String(duplicate)} className="technology-marks" aria-hidden={duplicate || undefined}>
          {technologies.map(({ name, image, width }) => <li key={name}>
            <img src={`/tecnologia/${image}`} alt={duplicate ? "" : name} width={width} height={32} />
          </li>)}
        </ul>)}
      </div>
    </div>
    <button className="technology-toggle" type="button" aria-label="Pausar el movimiento de los logos" aria-pressed={paused} onClick={() => setPaused(value => !value)} />
  </section>;
}
