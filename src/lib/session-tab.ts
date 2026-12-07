/**
 * Identificador de la pestaña que tiene la sesión del revendedor.
 *
 * Lo fija `ResellerSessionGuard` y lo leen las peticiones al backend
 * (`X-Tab-Id`): así el backend rechaza también las peticiones de una segunda
 * pestaña, no solo su latido.
 *
 * Se guarda en sessionStorage para que recargar la pestaña conserve el mismo
 * id (sessionStorage es por pestaña y sobrevive a la recarga).
 */

const STORAGE_KEY = "premiummm.session-tab-id";

let currentTabId: string | null = null;

function randomId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

/** El id guardado de esta pestaña, o uno nuevo. */
export function loadTabId(): string {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (stored && stored.length >= 8) return stored;
  } catch {
    /* sessionStorage bloqueado: id solo en memoria */
  }
  return renewTabId();
}

/**
 * Id nuevo para esta pestaña. Hace falta al "Duplicar pestaña": el navegador
 * copia el sessionStorage y las dos pestañas tendrían el mismo id.
 */
export function renewTabId(): string {
  const id = randomId();
  try {
    sessionStorage.setItem(STORAGE_KEY, id);
  } catch {
    /* sin persistencia */
  }
  return id;
}

export function setSessionTabId(id: string | null): void {
  currentTabId = id;
}

export function getSessionTabId(): string | null {
  return currentTabId;
}
