/**
 * Gorro de Papá Noel que se posa sobre la esquina del logo.
 *
 * Es CSS puro (`.season-only`): se pinta en el servidor siempre y sólo se ve
 * cuando <html> lleva `data-season="christmas"`, así no hay desajuste de
 * hidratación ni aparece tarde. El contenedor del logo tiene que ser `relative`.
 */
export default function SantaHat({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 64 56"
      className={`season-only pointer-events-none absolute ${className}`}
    >
      {/* Cuerpo */}
      <path
        d="M8 42 C 14 18, 30 4, 48 8 C 56 10, 60 20, 58 30 L 52 26 C 50 18, 40 16, 34 22 C 28 28, 26 36, 26 42 Z"
        fill="#d4163c"
      />
      {/* Sombra del pliegue */}
      <path
        d="M34 22 C 40 16, 50 18, 52 26 L 50 25 C 46 20, 40 20, 36 24 Z"
        fill="#a50f2d"
      />
      {/* Borla */}
      <circle cx="58" cy="32" r="6" fill="#f7f4f0" />
      {/* Ribete */}
      <rect x="4" y="38" width="28" height="12" rx="6" fill="#f7f4f0" />
    </svg>
  );
}
