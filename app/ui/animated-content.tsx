"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Mount-only adaptation of React Bits Animated Content (see licenses/react-bits.md).
export function AnimatedContent({ children, animate }: { children: ReactNode; animate: boolean }) {
  const element = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const reveal = element.current?.animate([
      { opacity: 0.68, transform: "translateY(8px)" },
      { opacity: 1, transform: "translateY(0)" },
    ], { duration: 260, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
    return () => reveal?.cancel();
  }, [animate]);
  return <div ref={element}>{children}</div>;
}
