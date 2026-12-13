"use client";

import { useEffect, type RefObject } from "react";

export function useMotionVisibility(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let inView = !("IntersectionObserver" in window);
    const update = () => {
      element.dataset.inView = String(inView && !document.hidden);
    };
    const observer = "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        update();
      })
      : null;

    observer?.observe(element);
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [ref]);
}
