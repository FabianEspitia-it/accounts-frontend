"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { readSeason } from "@/lib/seasonal";

/**
 * Decoración de temporada que vive sobre toda la app (sitio y dashboard):
 * una guirnalda de luces arriba y nieve cayendo.
 *
 * Todo es `pointer-events: none` y va por debajo de los modales (z-40 < z-50):
 * adorna, pero nunca se interpone entre el usuario y un botón.
 */
export default function SeasonalDecor() {
  // El atributo no cambia durante la visita; en el servidor no hay temporada.
  const active = useSyncExternalStore(
    noopSubscribe,
    () => readSeason() === "christmas",
    () => false
  );

  if (!active) return null;

  return (
    <>
      <div aria-hidden className="xmas-lights" />
      <Snowfall />
    </>
  );
}

const noopSubscribe = () => () => {};

type Flake = {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  phase: number;
  alpha: number;
};

/**
 * Nieve en un <canvas>: con cientos de copos, un <div> por copo le cuesta al
 * navegador mucho más que pintar círculos en un solo lienzo.
 */
function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Quien pidió menos movimiento no recibe nieve: es puro movimiento.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let frame = 0;
    let last = performance.now();

    // El color sale del tema (copos blancos en oscuro, lavanda en claro). Se
    // lee al cambiar de tema, no en cada fotograma.
    const readColor = () =>
      getComputedStyle(document.documentElement)
        .getPropertyValue("--snow-rgb")
        .trim() || "255 255 255";
    let color = readColor();
    const themeObserver = new MutationObserver(() => {
      color = readColor();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const makeFlake = (anywhere: boolean): Flake => ({
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : -8,
      r: 0.8 + Math.random() * 2.2,
      speed: 18 + Math.random() * 42,
      drift: 8 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.35 + Math.random() * 0.5,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Densidad según el área: en un móvil 100 copos taparían la pantalla.
      const target = Math.round(Math.min(140, (width * height) / 11000));
      flakes = Array.from({ length: target }, () => makeFlake(true));
    };

    const draw = (now: number) => {
      // Tope de 50 ms: al volver de otra pestaña no hay un salto de nieve.
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        f.y += f.speed * dt;
        f.phase += dt;
        const x = f.x + Math.sin(f.phase) * f.drift;
        if (f.y > height + 8) Object.assign(f, makeFlake(false));

        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgb(${color} / ${f.alpha})`;
        ctx.fill();
      }
      frame = requestAnimationFrame(draw);
    };

    const onVisibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };

    resize();
    frame = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(frame);
      themeObserver.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-40"
    />
  );
}
