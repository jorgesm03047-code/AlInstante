"use client";

import { useEffect, useRef, type ReactNode } from "react";

const frames = {
  text: [{ opacity: 1 }, { opacity: 1 }],
  ticket: [{ clipPath: "inset(0 35% 0 0 round 8px)" }, { clipPath: "inset(0 0 0 0 round 8px)" }],
  settle: [{ opacity: 0.55, transform: "scale(.965)" }, { opacity: 1, transform: "scale(1)" }],
  rise: [{ opacity: 0.64, transform: "translateY(14px)" }, { opacity: 1, transform: "translateY(0)" }],
};

export function Reveal({ children, className, variant = "ticket", delay = 0 }: { children: ReactNode; className?: string; variant?: keyof typeof frames; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!element || !("IntersectionObserver" in window) || typeof element.animate !== "function") return;
    const compact = window.matchMedia("(max-width: 839px), (pointer: coarse)").matches;
    let animations: Animation[] = [];
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || entry.intersectionRatio < 0.12) return;
      observer.disconnect();

      if (!preference.matches) {
        if (variant === "text") {
          const targets = Array.from(element.querySelectorAll<HTMLElement>("h1, h2, h3, p, .actions"));
          animations = targets.map((target, index) => {
            const heading = target.matches("h1, h2, h3");
            const keyframes = compact
              ? [
                { opacity: 0.78, transform: heading ? "translateY(18px)" : "translateY(10px)" },
                { opacity: 1, transform: "none" },
              ]
              : heading
                ? [
                  { opacity: 0, transform: "translateY(34px)", clipPath: "inset(0 0 100% 0)" },
                  { opacity: 1, transform: "translateY(0)", clipPath: "inset(0 0 0 0)" },
                ]
                : [
                  { opacity: 0, transform: "translateY(18px)" },
                  { opacity: 1, transform: "translateY(0)" },
                ];
            return target.animate(keyframes, {
              delay: delay + Math.min(index * (compact ? 45 : 95), compact ? 90 : 190),
              duration: compact ? (heading ? 430 : 330) : (heading ? 850 : 650),
              easing: "cubic-bezier(0.16, 1, 0.3, 1)",
              fill: "backwards",
            });
          });
        } else {
          animations = [element.animate(
            compact ? frames.rise : frames[variant],
            { delay, duration: compact ? 370 : 560, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
          )];
        }
      }
    }, { threshold: 0.12 });
    observer.observe(element);
    const stop = () => animations.forEach(animation => animation.cancel());
    preference.addEventListener("change", stop);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", stop);
      stop();
    };
  }, [variant, delay]);

  return <div ref={ref} className={className}>{children}</div>;
}
