"use client";

import { useCallback, useEffect, useState } from "react";
import { roleLabel, UserRole } from "@/lib/roles";
import { BADGE, BTN_NEUTRAL, CARD, PAGER, TH } from "../_components/ui";

/**
 * Incidentes de cambio de correo: alguien pidió un código y, dentro de los 15
 * minutos siguientes, llegó a esa cuenta el correo de "cambiamos tu correo".
 * En Disney el asunto no dice qué cambió; el backend lo lee del cuerpo y llega
 * en `change_detail` (correo, contraseña o ambos). Solo el cambio de correo
 * bloquea; si el correo no dice qué cambió queda como "review" (solo aviso).
 * Es el mismo registro que se manda por Telegram (manual de procedimientos).
 */

type IncidentAction =
  | "blocked"
  | "deleted"
  | "notified"
  | "already_blocked"
  | "already_deleted"
  // El correo no dice qué cambió (Disney): solo aviso, sin bloqueo.
  | "review";

type Incident = {
  id: string;
  requested_by: string | null;
  requested_by_name: string | null;
  requested_by_role: UserRole | null;
  service_name: string | null;
  service_action_name: string | null;
  account_email: string;
  phone_number: string | null;
  code: string | null;
  requested_at: string | null;
  code_email_received_at: string | null;
  change_email_subject: string | null;
  /** Qué se cambió según el correo (en Disney sale del cuerpo). */
  change_detail: string | null;
  change_email_received_at: string | null;
  action: IncidentAction;
  removed_accounts: string[];
  created_at: string | null;
};

type ListResponse = {
  total: number;
  items: Incident[];
};

const PAGE_SIZE = 25;

const ACTION_LABELS: Record<IncidentAction, { label: string; styles: string }> = {
  review: {
    label: "Revisar (sin bloqueo)",
    styles: "bg-amber-500/[0.08] text-amber-300/80 ring-amber-500/15",
  },
  blocked: {
    label: "Asesor bloqueado",
    styles: "bg-red-500/[0.08] text-red-300/80 ring-red-500/15",
  },
  deleted: {
    label: "Revendedor dado de baja",
    styles: "bg-red-500/[0.08] text-red-300/80 ring-red-500/15",
  },
  notified: {
    label: "Solo aviso",
    styles: "bg-amber-500/[0.08] text-amber-300/80 ring-amber-500/15",
  },
  already_blocked: {
    label: "Ya estaba bloqueado",
    styles: "bg-white/[0.05] text-white/50 ring-white/[0.08]",
  },
  already_deleted: {
    label: "Ya estaba dado de baja",
    styles: "bg-white/[0.05] text-white/50 ring-white/[0.08]",
  },
};

async function readError(res: Response): Promise<string> {
  try {
    const data = await res.json();
    if (typeof data?.detail === "string") return data.detail;
    if (typeof data?.error === "string") return data.error;
  } catch {
    /* fallthrough */
  }
  return `Error ${res.status}`;
}

function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("es-CO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(date);
}

export default function SecurityClient() {
  const [items, setItems] = useState<Incident[]>([]);
  const [total, setTotal] = useState(0);
  const [skip, setSkip] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const load = useCallback(async (currentSkip: number, signal: AbortSignal) => {
    const params = new URLSearchParams({
      skip: String(currentSkip),
      limit: String(PAGE_SIZE),
    });
    const res = await fetch(`/api/upstream/security/incidents?${params}`, {
      method: "GET",
      cache: "no-store",
      signal,
    });
    if (!res.ok) throw new Error(await readError(res));
    return (await res.json()) as ListResponse;
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setErrorMsg(null);
    (async () => {
      try {
        const data = await load(skip, controller.signal);
        setItems(Array.isArray(data?.items) ? data.items : []);
        setTotal(typeof data?.total === "number" ? data.total : 0);
      } catch (err) {
        if (controller.signal.aborted) return;
        setErrorMsg(
          err instanceof Error ? err.message : "No se pudieron cargar los incidentes"
        );
        setItems([]);
        setTotal(0);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    return () => controller.abort();
  }, [skip, reloadToken, load]);

  const canPrev = skip > 0 && !loading;
  const canNext = skip + PAGE_SIZE < total && !loading;
  const rangeStart = total === 0 ? 0 : skip + 1;
  const rangeEnd = Math.min(skip + PAGE_SIZE, total);

  return (
    <div className="animate-fade-in">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Seguridad</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-white/35">
            Cambios de correo detectados después de entregar un código, y la acción
            que se tomó con quien lo pidió. Los asesores bloqueados se reactivan desde
            Usuarios.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setReloadToken((k) => k + 1)}
          disabled={loading}
          className={BTN_NEUTRAL}
        >
          Actualizar
        </button>
      </div>

      <div className={`${CARD} overflow-hidden`}>
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-3.5 text-[0.75rem] text-white/35">
          <span>
            {total === 0 ? "Sin incidentes" : `Mostrando ${rangeStart}–${rangeEnd} de ${total}`}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1250px] text-left text-sm">
            <thead className="border-b border-white/[0.06]">
              <tr className="bg-white/[0.03] light:bg-[var(--ui-thead)]">
                <th className={TH}>Acción</th>
                <th className={TH}>Solicitado por</th>
                <th className={TH}>Servicio</th>
                <th className={TH}>Cuenta afectada</th>
                <th className={TH}>Código</th>
                <th className={TH}>Solicitud</th>
                <th className={TH}>Llegada código</th>
                <th className={TH}>Correo de cambio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {loading && items.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-sm text-white/25">
                    Cargando…
                  </td>
                </tr>
              )}

              {!loading && errorMsg && (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-sm text-red-300/80">
                    {errorMsg}
                  </td>
                </tr>
              )}

              {!loading && !errorMsg && items.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-sm text-white/20">
                    No se ha detectado ningún cambio de correo.
                  </td>
                </tr>
              )}

              {!errorMsg &&
                items.map((it) => {
                  const action = ACTION_LABELS[it.action] ?? ACTION_LABELS.notified;
                  return (
                    <tr key={it.id} className="align-top transition-colors hover:bg-white/[0.02]">
                      <td className="px-4 py-3">
                        <span className={`${BADGE} ${action.styles}`}>{action.label}</span>
                        {it.removed_accounts.length > 0 && (
                          <details className="mt-2 text-[0.75rem] text-white/40">
                            <summary className="cursor-pointer">
                              {it.removed_accounts.length} acceso(s) quitado(s)
                            </summary>
                            <ul className="mt-1 space-y-0.5 font-mono">
                              {it.removed_accounts.map((a) => (
                                <li key={a}>{a}</li>
                              ))}
                            </ul>
                          </details>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-white/75">{it.requested_by ?? "—"}</p>
                        <p className="mt-1 text-[0.75rem] text-white/30">
                          {[
                            it.requested_by_name,
                            it.requested_by_role ? roleLabel(it.requested_by_role) : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                        {it.phone_number && (
                          <p className="mt-1 font-mono text-[0.75rem] text-white/35">
                            WhatsApp: {it.phone_number}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-white/70">{it.service_name ?? "—"}</p>
                        <p className="mt-1 text-[0.75rem] text-white/30">
                          {it.service_action_name ?? ""}
                        </p>
                      </td>
                      <td className="px-4 py-3 font-mono text-[0.8rem] text-white/60">
                        {it.account_email}
                      </td>
                      <td className="px-4 py-3 font-mono text-[0.8rem] text-white/60">
                        {it.code ?? "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-[0.75rem] text-white/40">
                        {formatDateTime(it.requested_at)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-[0.75rem] text-white/40">
                        {formatDateTime(it.code_email_received_at)}
                      </td>
                      <td className="px-4 py-3">
                        <p className="whitespace-nowrap font-mono text-[0.75rem] text-white/60">
                          {formatDateTime(it.change_email_received_at)}
                        </p>
                        <p className="mt-1 max-w-[16rem] text-[0.75rem] text-white/30">
                          {it.change_email_subject ?? ""}
                        </p>
                        {it.change_detail && (
                          <p className="mt-1 max-w-[16rem] text-[0.75rem] text-white/60">
                            Cambió: {it.change_detail}
                          </p>
                        )}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        {total > PAGE_SIZE && (
          <div className="flex items-center justify-end gap-2 border-t border-white/[0.06] px-5 py-3.5">
            <button
              type="button"
              className={PAGER}
              disabled={!canPrev}
              onClick={() => setSkip(Math.max(0, skip - PAGE_SIZE))}
            >
              Anterior
            </button>
            <button
              type="button"
              className={PAGER}
              disabled={!canNext}
              onClick={() => setSkip(skip + PAGE_SIZE)}
            >
              Siguiente
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
