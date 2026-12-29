"use client";

import { useEffect, useRef } from "react";

export default function ParticleWave({ motion }: { motion: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const phase = useRef(0);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0, height = 0, frame = 0, last = 0;
    let px = 0, py = 0, targetX = 0, targetY = 0;
    let strength = 0, active = false, radius = 240;
    const wake: {x: number; y: number; age: number}[] = [];

    function pull(x: number, y: number) {
      if (strength === 0) return 0;
      const dx = px - x, dy = py - y;
      const f = Math.max(0, 1 - (dx * dx + dy * dy) / (radius * radius));
      return strength * f * f;
    }

    function release() {
      active = false;
    }

    function advance(elapsed: number) {
      const follow = 1 - Math.exp(-elapsed / 60);
      px += (targetX - px) * follow;
      py += (targetY - py) * follow;
      strength += ((active ? 1 : 0) - strength) *
        (1 - Math.exp(-elapsed / (active ? 110 : 155)));
      if (!active && strength < .002) strength = 0;
      for (const pt of wake) pt.age += elapsed;
      while (wake.length && wake[0].age > 450) wake.shift();
      const prev = wake[wake.length - 1];
      if (active && (!prev || Math.hypot(px - prev.x, py - prev.y) > 4))
        wake.push({x:px, y:py, age:0});
    }

    function paint(c: CanvasRenderingContext2D) {
      if (!width || !height) return;
      const t = phase.current, mobile = width < 760;
      c.clearRect(0, 0, width, height);

      // Illuminate nearby tracks without changing the foreground contrast.
      if (strength > 0) {
        const glow = c.createRadialGradient(px, py, 0, px, py, radius);
        glow.addColorStop(0, "rgba(189,255,140,.21)");
        glow.addColorStop(.42, "rgba(77,220,164,.115)");
        glow.addColorStop(1, "rgba(32,211,190,0)");
        c.fillStyle = glow;
        c.globalAlpha = strength;
        c.fillRect(px-radius, py-radius, radius*2, radius*2);
        c.globalAlpha = 1;
      }

      // A slowly scrolling grid on the complete viewport.
      const gap = mobile ? 48 : 64;
      const offset = (t * 12) % gap;
      c.strokeStyle = "rgba(118,211,160,.075)";
      c.lineWidth = 1;
      c.beginPath();
      for (let x = 0; x <= width; x += gap) {
        c.moveTo(x + .5, 0); c.lineTo(x + .5, height);
      }
      for (let y = offset; y <= height; y += gap) {
        c.moveTo(0, y + .5); c.lineTo(width, y + .5);
      }
      c.stroke();

      if (strength > 0) {
        c.lineWidth = 1.1;
        c.lineCap = "round";
        for (let i = 1; i < wake.length; i++) {
          const a = wake[i-1], b = wake[i];
          c.strokeStyle = "#96f8bb";
          c.globalAlpha = .48 * strength * (1 - a.age / 450) ** 2;
          c.beginPath();
          c.moveTo(a.x, a.y);
          c.lineTo(b.x, b.y);
          c.stroke();
        }
        c.globalAlpha = 1;
      }

      // Two flowing bands of luminous data curves. Their tracks are brighter
      // near the edges, leaving the reading area deliberately darker.
      for (let band = 0; band < 2; band++) {
        c.globalAlpha = 1;
        const rows = mobile ? 9 : 16;
        const base = band === 0 ? .73 : .27;
        const amplitude = Math.min(height * .17, mobile ? 92 : 152);
        const step = Math.max(9, width / 110);
        const wave = (x: number, row: number) => {
          const u = x / width, z = row / (rows - 1);
          const naturalY = height * base + amplitude * (
            .80 * Math.sin(5.7 * u - t * .64 + band * 2.6 + z * 1.5) +
            .37 * Math.cos(10.5 * u + t * .42 + band * 1.8 - z) +
            (z - .5) * 1.38
          );
          // Use the same deformation for the lines and their moving points.
          return naturalY + (py - naturalY) * .78 * pull(x, naturalY);
        };
        const gradient = c.createLinearGradient(0, 0, width, 0);
        gradient.addColorStop(0, band === 0 ? "rgba(160,249,117,.29)" : "rgba(101,232,206,.04)");
        gradient.addColorStop(.36, "rgba(101,232,206,.075)");
        gradient.addColorStop(.61, "rgba(151,248,133,.09)");
        gradient.addColorStop(1, band === 0 ? "rgba(101,232,206,.36)" : "rgba(160,249,117,.27)");
        c.strokeStyle = gradient;
        c.lineWidth = .8;
        c.beginPath();
        for (let row = 0; row < rows; row++) {
          c.moveTo(0, wave(0, row));
          for (let x = step; x < width; x += step) c.lineTo(x, wave(x, row));
          c.lineTo(width, wave(width, row));
        }
        c.stroke();
        if (strength > 0) {
          const highlight = c.createRadialGradient(px, py, 0, px, py, radius * .8);
          highlight.addColorStop(0, "rgba(191,255,150,.55)");
          highlight.addColorStop(1, "rgba(101,232,206,0)");
          c.strokeStyle = highlight;
          c.globalAlpha = strength;
          c.stroke();
        }

        // Moving points follow the curves, so the motion is visible even in
        // sections where the foreground covers most of the background.
        for (let row = 0; row < rows; row++) {
          const z = row / (rows - 1);
          for (let i = 0; i < (mobile ? 22 : 35); i++) {
            const u = ((i / (mobile ? 22 : 35) + t * (.028 + z * .018) + row * .027) % 1);
            const x = (band === 1 ? 1 - u : u) * width;
            const y = wave(x, row);
            const edge = Math.pow(Math.abs(x / width - .5) * 2, 1.2);
            const near = pull(x, y);
            c.globalAlpha = Math.min(1, .17 + .47 * edge + .61 * near);
            c.fillStyle = row % 3 === 0 ? "#61e8c7" : "#b7fa8b";
            c.beginPath();
            c.arc(x, y, (row % 4 === 0 ? 1.65 : .92) + .85 * near, 0, Math.PI * 2);
            c.fill();
          }
        }
      }

      // Sparse, independently drifting sparks across the full screen.
      const n = mobile ? 34 : 72;
      for (let i = 1; i <= n; i++) {
        const x = ((i * .61803399 + t * (.003 + i % 5 * .001)) % 1) * width;
        const y = height - ((i * 83.7 + t * (7 + i % 13)) % height);
        c.fillStyle = i % 4 === 0 ? "#d0ffbb" : "#74e8c2";
        c.globalAlpha = .16 + .29 * (.5 + .5 * Math.sin(i * 2.4 + t * .85));
        const near = pull(x, y);
        const size = (i % 7 === 0 ? 2.4 : 1.2) + near;
        c.globalAlpha = Math.min(1, c.globalAlpha + near * .52);
        c.fillRect(x + (px - x) * near * .65, y + (py - y) * near * .65, size, size);
      }
      c.globalAlpha = 1;
    }

    function tick(now: number) {
      if (!last || now - last >= (active || strength > 0 ? 15 : 32)) {
        const elapsed = last ? Math.min(now - last, 70) : 0;
        phase.current += elapsed / 1000;
        advance(elapsed);
        last = now;
        paint(ctx!);
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      if (motion && !reduce.matches && !document.hidden) {
        frame = requestAnimationFrame(tick);
      } else {
        release();
        strength = 0;
        wake.length = 0;
        paint(ctx!);
      }
    }
    function resize() {
      width = canvas!.clientWidth;
      height = canvas!.clientHeight;
      radius = Math.min(300, Math.max(155, width * .215));
      const scale = Math.min(devicePixelRatio || 1, 1.5);
      canvas!.width = Math.round(width * scale);
      canvas!.height = Math.round(height * scale);
      ctx!.setTransform(scale, 0, 0, scale, 0, 0);
      paint(ctx!);
    }
    function pointer(event: PointerEvent) {
      if (!motion || reduce.matches || document.hidden) return;
      if (event.pointerType !== "mouse") return release();
      targetX = event.clientX;
      targetY = event.clientY;
      if (!active) {
        px = targetX;
        py = targetY;
        wake.length = 0;
      }
      active = true;
    }
    const bounds = new ResizeObserver(resize);
    resize();
    bounds.observe(canvas);
    reduce.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pointermove", pointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", release);
    window.addEventListener("blur", release);
    window.addEventListener("pointercancel", release);
    sync();
    return () => {
      cancelAnimationFrame(frame);
      bounds.disconnect();
      reduce.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointermove", pointer);
      document.documentElement.removeEventListener("pointerleave", release);
      window.removeEventListener("blur", release);
      window.removeEventListener("pointercancel", release);
    };
  }, [motion]);

  return <canvas ref={ref} aria-hidden="true" className="particle-wave"/>;
}
