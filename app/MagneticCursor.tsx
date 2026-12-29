"use client";

import { useEffect, useRef } from "react";

export default function MagneticCursor() {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = layer.current!;
    const ring = root.firstElementChild as HTMLElement;
    const dot = root.lastElementChild as HTMLElement;
    const desktop = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)");
    let x = 0, y = 0, cx = 0, cy = 0, tx = 0, ty = 0;
    let frame = 0, last = 0, active = false;

    function reset() {
      document.documentElement.classList.remove("cursor-active");
      root.hidden = true;
      active = false;
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    }

    function draw(time: number) {
      const ease = 1 - Math.exp(-Math.min(50, last ? time - last : 16) / 42);
      last = time;
      cx += (tx - cx) * ease;
      cy += (ty - cy) * ease;
      const moving = Math.hypot(tx - cx, ty - cy) > .1;
      if (!moving) { cx = tx; cy = ty; last = 0; }
      ring.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0) translate(-50%,-50%)';
      frame = moving ? requestAnimationFrame(draw) : 0;
    }

    function update(target: Element | null) {
      if (!target || target.closest('input, textarea, select, [contenteditable], label')) return reset();
      const link = target.closest('a[href], button:enabled');
      tx = x; ty = y;
      if (link) {
        const rect = link.getBoundingClientRect();
        // Pull only the halo. The dot always marks the true click position.
        tx += Math.max(-12, Math.min(12, (rect.left + rect.width / 2 - x) * .48));
        ty += Math.max(-12, Math.min(12, (rect.top + rect.height / 2 - y) * .48));
      }
      root.classList.toggle("attracted", !!link);
      dot.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%)';
      if (!active) {
        cx = x; cy = y;
        active = true;
        root.hidden = false;
        document.documentElement.classList.add("cursor-active");
        draw(performance.now());
      } else if (!frame) frame = requestAnimationFrame(draw);
    }

    function move(event: PointerEvent) {
      if (!desktop.matches || event.pointerType !== "mouse") return reset();
      x = event.clientX; y = event.clientY;
      update(event.target instanceof Element ? event.target : null);
    }
    function scroll() {
      if (active) update(document.elementFromPoint(x, y));
    }
    desktop.addEventListener("change", reset);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", move);
    window.addEventListener("blur", reset);
    window.addEventListener("keydown", reset);
    window.addEventListener("scroll", scroll, true);
    document.addEventListener("visibilitychange", reset);
    document.documentElement.addEventListener("pointerleave", reset);
    return () => {
      reset();
      desktop.removeEventListener("change", reset);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      window.removeEventListener("blur", reset);
      window.removeEventListener("keydown", reset);
      window.removeEventListener("scroll", scroll, true);
      document.removeEventListener("visibilitychange", reset);
      document.documentElement.removeEventListener("pointerleave", reset);
    };
  }, []);

  return <div ref={layer} hidden aria-hidden="true" className="magnetic-cursor"><i/><b/></div>;
}
