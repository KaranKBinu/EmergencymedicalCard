"use client";

import { useEffect } from "react";

export default function InteractionFeedback() {
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const pulse = (target: EventTarget | null) => {
      if (reducedMotion.matches || !(target instanceof Element)) return;
      const control = target.closest<HTMLElement>('button, a[href], [role="button"]');
      if (!control || control.matches(':disabled, [aria-disabled="true"]')) return;
      control.animate(
        [{ filter: "brightness(1)" }, { filter: "brightness(1.16)" }, { filter: "brightness(1)" }],
        { duration: 210, easing: "cubic-bezier(.2,.8,.2,1)" },
      );
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button === 0) pulse(event.target);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (!event.repeat && (event.key === "Enter" || event.key === " ")) pulse(event.target);
    };

    document.addEventListener("pointerdown", onPointerDown, { capture: true, passive: true });
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, []);

  return null;
}
