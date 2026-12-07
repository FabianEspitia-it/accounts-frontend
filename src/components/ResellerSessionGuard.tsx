"use client";

import { useEffect, useRef, useState } from "react";

import { PANEL } from "@/components/site/tokens";
import { getClientAccessToken } from "@/lib/auth/get-client-access-token";
import { getBackendBaseUrl } from "@/lib/env";
import {
  loadTabId,
  renewTabId,
  setSessionTabId,
} from "@/lib/session-tab";

/**
 * Un revendedor solo puede tener la plataforma abierta en una pestaña.
 *
 * Dos capas:
 * 1. Web Locks (mismo navegador): la primera pestaña toma un candado; las
 *    demás quedan en espera con un aviso a pantalla completa y, si la primera
 *    se cierra, la siguiente toma el relevo sola.
 * 2. Latido al backend cada 30 s con el id de la pestaña: es lo que manda de
 *    verdad. Cubre navegadores sin Web Locks, www y sin www (orígenes
 *    distintos) y cookies copiadas a otro equipo, y es lo que dispara el aviso
 *    a Telegram. Otro dispositivo u otro navegador ya ni siquiera entra: el
 *    backend rechaza el login mientras esta sesión tenga latido.
 *
 * Solo se monta para revendedores (ver `app/layout.tsx`); aun así, si el
 * backend responde `enforced: false` se apaga.
 */

const HEARTBEAT_MS = 30_000;
const LOCK_NAME = "premiummm-reseller-session";

type State = "active" | "other-tab" | "ended";

export default function ResellerSessionGuard() {
  const [state, setState] = useState<State>("active");
  const [message, setMessage] = useState<string | null>(null);
  const tabIdRef = useRef<string | null>(null);
  const holdingRef = useRef(false);

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setInterval> | null = null;
    let releaseLock: (() => void) | null = null;

    const heartbeatUrl = `${getBackendBaseUrl()}/users/session/heartbeat`;

    async function beat(probe = false): Promise<void> {
      const tabId = tabIdRef.current;
      if (!tabId || stopped) return;

      const token = await getClientAccessToken();
      if (stopped) return;
      if (!token) {
        endSession(null);
        return;
      }

      let res: Response;
      try {
        res = await fetch(heartbeatUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ tab_id: tabId, probe }),
          cache: "no-store",
        });
      } catch {
        // Sin red: no se castiga, se reintenta en el siguiente latido.
        return;
      }
      if (stopped) return;

      if (res.ok) {
        const data = (await res.json().catch(() => ({}))) as {
          enforced?: boolean;
        };
        if (data.enforced === false) {
          stop();
          return;
        }
        if (!probe) {
          holdingRef.current = true;
          setState("active");
        }
        return;
      }

      const detail = await readDetail(res);
      if (res.status === 409) {
        holdingRef.current = false;
        setMessage(detail);
        setState("other-tab");
        return;
      }
      if (res.status === 401) {
        endSession(detail);
      }
      // 403 (fuera de horario) y 5xx: las pantallas ya lo muestran al pedir
      // un código; aquí no se interrumpe.
    }

    function endSession(detail: string | null) {
      holdingRef.current = false;
      stop();
      setMessage(detail);
      setState("ended");
      // Otro equipo inició sesión, o el admin bloqueó al usuario: se limpian
      // las cookies y al login.
      void fetch("/api/auth/logout", { method: "POST" }).finally(() => {
        window.location.replace("/login?motivo=sesion");
      });
    }

    function startBeating() {
      if (stopped) return;
      void beat();
      if (timer) clearInterval(timer);
      timer = setInterval(() => void beat(), HEARTBEAT_MS);
    }

    function stop() {
      stopped = true;
      if (timer) clearInterval(timer);
      timer = null;
      releaseLock?.();
    }

    function onVisible() {
      if (document.visibilityState === "visible" && !stopped) void beat();
    }

    function onPageHide() {
      // Recarga o cierre: soltar la sesión para que la siguiente pestaña (o
      // esta misma tras recargar) no tenga que esperar a que caduque.
      if (!holdingRef.current || !tabIdRef.current) return;
      const body = new Blob([JSON.stringify({ tab_id: tabIdRef.current })], {
        type: "application/json",
      });
      navigator.sendBeacon?.("/api/auth/session/release", body);
    }

    function onPageShow(e: PageTransitionEvent) {
      // Vuelta desde el bfcache: la sesión se soltó en pagehide.
      if (e.persisted && !stopped) void beat();
    }

    tabIdRef.current = loadTabId();
    setSessionTabId(tabIdRef.current);

    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("pageshow", onPageShow);

    const locks = typeof navigator !== "undefined" ? navigator.locks : undefined;

    if (!locks) {
      startBeating();
    } else {
      const held = new Promise<void>((resolve) => {
        releaseLock = resolve;
      });

      void locks.request(LOCK_NAME, { ifAvailable: true }, async (lock) => {
        if (stopped) return;

        if (lock) {
          startBeating();
          await held;
          return;
        }

        // Otra pestaña de este navegador tiene la sesión. Id propio (al
        // duplicar una pestaña se copia el sessionStorage) y aviso al backend
        // sin quitarle la sesión a la otra.
        tabIdRef.current = renewTabId();
        setSessionTabId(tabIdRef.current);
        setState("other-tab");
        void beat(true);

        // En cola: si la otra pestaña se cierra, esta toma el relevo.
        void locks.request(LOCK_NAME, async () => {
          if (stopped) return;
          startBeating();
          await held;
        });
      });
    }

    return () => {
      stop();
      setSessionTabId(null);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  if (state === "active") return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="session-guard-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-site-bg/90 px-5 backdrop-blur-md"
    >
      <div className={`w-full max-w-[26rem] p-7 sm:p-8 ${PANEL}`}>
        <div className="flex size-11 items-center justify-center rounded-xl bg-premium_pink/10 text-premium_pink ring-1 ring-premium_pink/20">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            aria-hidden
            className="size-5"
          >
            <rect x="3" y="4" width="18" height="14" rx="2" />
            <path strokeLinecap="round" d="M3 8h18M8 21h8" />
          </svg>
        </div>

        <h2
          id="session-guard-title"
          className="mt-5 text-[1.35rem] font-extrabold leading-tight tracking-tight text-site-text"
        >
          {state === "ended"
            ? "Tu sesión se cerró"
            : "Ya tienes la plataforma abierta"}
        </h2>

        <p className="mt-2.5 text-[0.92rem] leading-relaxed text-site-muted">
          {state === "ended"
            ? message ?? "Vuelve a iniciar sesión para continuar."
            : message ??
              "Tu usuario solo puede estar abierto en una pestaña a la vez. Cierra la otra pestaña o ventana para continuar aquí."}
        </p>

        {state === "other-tab" && (
          <p className="mt-5 flex items-center gap-2.5 text-[0.82rem] text-site-faint">
            <svg viewBox="0 0 24 24" aria-hidden className="size-4 animate-spin">
              <circle
                cx="12"
                cy="12"
                r="9"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeOpacity="0.3"
              />
              <path
                d="M21 12a9 9 0 0 0-9-9"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
            Esta pestaña continúa sola en cuanto cierres la otra.
          </p>
        )}
      </div>
    </div>
  );
}

async function readDetail(res: Response): Promise<string | null> {
  try {
    const data = await res.json();
    return typeof data?.detail === "string" ? data.detail : null;
  } catch {
    return null;
  }
}
