import { getClientAccessToken } from "@/lib/auth/get-client-access-token";
import { getBackendBaseUrl } from "@/lib/env";
import { getSessionTabId } from "@/lib/session-tab";

export type StreamingResult<T> =
  | { ok: true; data: T }
  /**
   * `detail` es el mensaje del backend, ya en español y pensado para leerse.
   * Hace falta porque un mismo código puede significar cosas distintas: un 403
   * es "esta cuenta no es tuya" o "estás fuera de tu horario", y la pantalla
   * no puede adivinar cuál.
   */
  | { ok: false; status: number; detail?: string };

export type CodeResponse = { code: string };
export type LinkResponse = { link: string };

type Service =
  | "netflix"
  | "disney"
  | "hbo"
  | "prime"
  | "spotify"
  | "universal"
  | "crunchyroll"
  | "microsoft"
  | "paramount"
  | "vix";

/**
 * Overrides heredados del esquema anterior (`NEXT_PUBLIC_<SERVICIO>` = URL completa
 * del servicio). Si no están definidos se usa `${BACKEND_API_URL}/<servicio>`.
 */
const SERVICE_BASE_OVERRIDES: Record<Service, string | undefined> = {
  netflix: process.env.NEXT_PUBLIC_NETFLIX,
  disney: process.env.NEXT_PUBLIC_DISNEY,
  hbo: process.env.NEXT_PUBLIC_HBO,
  prime: process.env.NEXT_PUBLIC_PRIME,
  spotify: process.env.NEXT_PUBLIC_SPOTIFY,
  universal: process.env.NEXT_PUBLIC_UNIVERSAL,
  crunchyroll: process.env.NEXT_PUBLIC_CRUNCHYROLL,
  microsoft: process.env.NEXT_PUBLIC_MICROSOFT,
  paramount: process.env.NEXT_PUBLIC_PARAMOUNT,
  vix: process.env.NEXT_PUBLIC_VIX,
};

function buildServiceUrl(service: Service, path: string): string {
  const override = SERVICE_BASE_OVERRIDES[service]?.trim().replace(/\/$/, "");
  const base = override || `${getBackendBaseUrl()}/${service}`;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalized}`;
}

/** El `detail` de FastAPI, si vino y es texto. */
async function readDetail(res: Response): Promise<string | undefined> {
  try {
    const data = await res.json();
    return typeof data?.detail === "string" ? data.detail : undefined;
  } catch {
    return undefined;
  }
}

async function authHeaders(): Promise<Headers | null> {
  const access = await getClientAccessToken();
  if (!access) return null;

  const headers = new Headers();
  headers.set("Content-Type", "application/json");
  headers.set("Authorization", `Bearer ${access}`);
  // Revendedores: el backend rechaza (409) las peticiones de una pestaña que
  // no es la dueña de la sesión.
  const tabId = getSessionTabId();
  if (tabId) headers.set("X-Tab-Id", tabId);
  return headers;
}

async function request<T>(
  service: Service,
  path: string,
  init: { method: "GET" } | { method: "POST"; body: unknown }
): Promise<StreamingResult<T>> {
  const headers = await authHeaders();
  if (!headers) {
    return { ok: false, status: 401 };
  }

  try {
    const res = await fetch(buildServiceUrl(service, path), {
      method: init.method,
      headers,
      body: init.method === "POST" ? JSON.stringify(init.body) : undefined,
      cache: "no-store",
    });

    if (!res.ok) {
      const detail = await readDetail(res);
      // Algunos servicios atrapan su propio HTTPException y lo relanzan como
      // 400 con `detail: "404: Code not found"`; el status real va en el texto.
      const wrapped = detail?.match(/^(\d{3}):\s*/);
      if (wrapped) {
        return { ok: false, status: Number(wrapped[1]), detail: undefined };
      }
      return { ok: false, status: res.status, detail };
    }

    const data = (await res.json()) as T;
    return { ok: true, data };
  } catch (error) {
    console.error(`${service} request error`, error);
    return { ok: false, status: 0 };
  }
}

function postJson<T>(
  service: Service,
  path: string,
  body: unknown
): Promise<StreamingResult<T>> {
  return request<T>(service, path, { method: "POST", body });
}

function getJson<T>(service: Service, path: string): Promise<StreamingResult<T>> {
  return request<T>(service, path, { method: "GET" });
}

/* ---------------------------------- Netflix --------------------------------- */

export function requestNetflixSessionCode(
  email: string
): Promise<StreamingResult<CodeResponse>> {
  return postJson<CodeResponse>("netflix", "/session_code/", { email });
}

export function requestNetflixVerificationCode(
  email: string
): Promise<StreamingResult<CodeResponse>> {
  return postJson<CodeResponse>("netflix", "/verification_code/", { email });
}

export function requestNetflixPasswordReset(
  email: string
): Promise<StreamingResult<LinkResponse>> {
  return postJson<LinkResponse>("netflix", "/password_reset/", { email });
}

export function requestNetflixUpdateHome(
  email: string
): Promise<StreamingResult<LinkResponse>> {
  return getJson<LinkResponse>("netflix", `/home_code/${encodeURIComponent(email)}`);
}

export function requestNetflixTemporalAccess(
  email: string
): Promise<StreamingResult<LinkResponse>> {
  return getJson<LinkResponse>(
    "netflix",
    `/temporal_access/${encodeURIComponent(email)}`
  );
}

export function requestNetflixNewSession(
  email: string
): Promise<StreamingResult<LinkResponse>> {
  return getJson<LinkResponse>("netflix", `/new_session/${encodeURIComponent(email)}`);
}

/* ---------------------------------- Disney ---------------------------------- */

export function requestDisneySessionCode(
  email: string
): Promise<StreamingResult<CodeResponse>> {
  return postJson<CodeResponse>("disney", "/session_code/", { email });
}

export function requestDisneyHomeCode(
  email: string
): Promise<StreamingResult<CodeResponse>> {
  return postJson<CodeResponse>("disney", "/home_code/", { email });
}

/* ------------------------------------ HBO ----------------------------------- */

export function requestHboSessionCode(
  email: string
): Promise<StreamingResult<CodeResponse>> {
  return postJson<CodeResponse>("hbo", "/session_code/", { email });
}

export function requestHboPasswordReset(
  email: string
): Promise<StreamingResult<LinkResponse>> {
  return postJson<LinkResponse>("hbo", "/restor_password/", { email });
}

/* ----------------------------------- Prime ---------------------------------- */

export function requestPrimeSessionCode(
  email: string
): Promise<StreamingResult<CodeResponse>> {
  return postJson<CodeResponse>("prime", "/session_code/", { email });
}

export function requestPrimePasswordHelp(
  email: string
): Promise<StreamingResult<CodeResponse>> {
  return postJson<CodeResponse>("prime", "/password_help/", { email });
}

/* --------------------------------- Microsoft -------------------------------- */

export function requestMicrosoftOneTimeCode(
  email: string
): Promise<StreamingResult<CodeResponse>> {
  return postJson<CodeResponse>("microsoft", "/one_time_code/", { email });
}

/* ---------------------------------- Spotify --------------------------------- */

export function requestSpotifySessionCode(
  email: string
): Promise<StreamingResult<CodeResponse>> {
  return postJson<CodeResponse>("spotify", "/session_code/", { email });
}

export function requestSpotifyPasswordReset(
  email: string
): Promise<StreamingResult<LinkResponse>> {
  return postJson<LinkResponse>("spotify", "/password_reset/", { email });
}

/* --------------------------------- Universal -------------------------------- */

export function requestUniversalActivationCode(
  email: string
): Promise<StreamingResult<CodeResponse>> {
  return postJson<CodeResponse>("universal", "/session_code/", { email });
}

/* -------------------------------- Crunchyroll ------------------------------- */

export function requestCrunchyrollLoginLink(
  email: string
): Promise<StreamingResult<LinkResponse>> {
  return getJson<LinkResponse>(
    "crunchyroll",
    `/login_link/${encodeURIComponent(email)}`
  );
}

export function requestCrunchyrollPasswordReset(
  email: string
): Promise<StreamingResult<LinkResponse>> {
  return postJson<LinkResponse>("crunchyroll", "/password_reset/", { email });
}

/* --------------------------------- Paramount+ ------------------------------- */

export function requestParamountPasswordReset(
  email: string
): Promise<StreamingResult<LinkResponse>> {
  return postJson<LinkResponse>("paramount", "/password_reset/", { email });
}

export function requestParamountSignOut(
  email: string
): Promise<StreamingResult<LinkResponse>> {
  return postJson<LinkResponse>("paramount", "/sign_out/", { email });
}

/* ------------------------------------ ViX ----------------------------------- */

export function requestVixPasswordReset(
  email: string
): Promise<StreamingResult<LinkResponse>> {
  return postJson<LinkResponse>("vix", "/password_reset/", { email });
}
