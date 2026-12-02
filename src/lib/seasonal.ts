/**
 * Temporadas del sitio.
 *
 * La temporada se decide en el navegador y no en el servidor: el layout raíz
 * se puede prerenderizar en el build, y una fecha calculada ahí se quedaría
 * congelada hasta el siguiente despliegue. Así que, igual que el tema claro /
 * oscuro, un script inline del <head> deja `data-season` en <html> antes del
 * primer pintado y el CSS hace el resto (ver `html[data-season]` en globals.css).
 *
 * `NEXT_PUBLIC_SEASONAL_THEME` permite forzarla:
 *   - "christmas" → siempre navidad (útil para probar en cualquier fecha).
 *   - "off"       → nunca.
 *   - sin definir → por fecha (ver `isChristmasSeason`).
 */

export type Season = "christmas";

export const SEASON_OVERRIDE = process.env.NEXT_PUBLIC_SEASONAL_THEME ?? "";

/**
 * Del 1 de diciembre al 6 de enero (Reyes), que es como se vive la temporada
 * en Colombia: empieza con las velitas y no termina el 25.
 */
export function isChristmasSeason(date: Date): boolean {
  const month = date.getMonth(); // 0 = enero
  const day = date.getDate();
  return month === 11 || (month === 0 && day <= 6);
}

/** Se lee desde componentes cliente: la verdad es el atributo, no React. */
export function readSeason(): Season | null {
  if (typeof document === "undefined") return null;
  return document.documentElement.dataset.season === "christmas"
    ? "christmas"
    : null;
}

/**
 * Misma lógica que `isChristmasSeason`, duplicada a mano porque viaja como
 * texto al <head>: cambiar una es cambiar la otra.
 */
export const SEASON_INIT_SCRIPT = `(function(){try{
var o=${JSON.stringify(SEASON_OVERRIDE)};
if(o==="off")return;
var n=new Date(),m=n.getMonth(),d=n.getDate();
if(o==="christmas"||m===11||(m===0&&d<=6))document.documentElement.dataset.season="christmas";
}catch(e){}})();`;
