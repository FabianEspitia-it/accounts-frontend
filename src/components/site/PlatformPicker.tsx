"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";

import type { UserRole } from "@/lib/roles";
import {
  brandVars,
  platformsForRole,
  type Platform,
  type PlatformId,
} from "@/lib/services-catalog";

/**
 * Plataforma elegida la última vez. Al volver de un trámite con "atrás" el
 * revendedor cae en la misma plataforma en vez de volver a buscarla.
 */
const STORAGE_KEY = "home:platform";

function readStoredPlatform(platforms: Platform[]): PlatformId | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return platforms.some((p) => p.id === stored) ? (stored as PlatformId) : null;
  } catch {
    return null;
  }
}

function storePlatform(id: PlatformId) {
  try {
    window.localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // Sin almacenamiento (modo privado, bloqueado): solo no se recuerda.
  }
}

/**
 * Todas las plataformas a la vista como pestañas y, debajo, solo los trámites
 * de la elegida. Con tarjetas apiladas, las últimas plataformas quedaban al
 * fondo de la página y había que bajar para saber que existían.
 */
export default function PlatformPicker({ role }: { role: UserRole | null }) {
  // Algunas plataformas son solo para ciertos roles (Microsoft, para asesores y admins).
  const PLATFORMS = useMemo(() => platformsForRole(role), [role]);
  const [selectedId, setSelectedId] = useState<PlatformId>(PLATFORMS[0].id);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const stored = readStoredPlatform(PLATFORMS);
    if (stored) setSelectedId(stored);
  }, [PLATFORMS]);

  const selectedIndex = Math.max(
    0,
    PLATFORMS.findIndex((p) => p.id === selectedId)
  );
  const selected = PLATFORMS[selectedIndex];

  function select(index: number) {
    const platform = PLATFORMS[index];
    setSelectedId(platform.id);
    storePlatform(platform.id);
  }

  // Flechas, Inicio y Fin, como cualquier lista de pestañas.
  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const last = PLATFORMS.length - 1;
    const next = {
      ArrowRight: selectedIndex === last ? 0 : selectedIndex + 1,
      ArrowDown: selectedIndex === last ? 0 : selectedIndex + 1,
      ArrowLeft: selectedIndex === 0 ? last : selectedIndex - 1,
      ArrowUp: selectedIndex === 0 ? last : selectedIndex - 1,
      Home: 0,
      End: last,
    }[event.key];

    if (next === undefined) return;
    event.preventDefault();
    select(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <div className="mt-10">
      <div
        role="tablist"
        aria-label="Plataformas"
        className={`grid grid-cols-2 gap-2.5 sm:grid-cols-4 ${
          PLATFORMS.length > 8
            ? "lg:grid-cols-5"
            : PLATFORMS.length > 7
              ? "lg:grid-cols-8"
              : "lg:grid-cols-7"
        }`}
      >
        {PLATFORMS.map((platform, index) => {
          const isSelected = index === selectedIndex;
          const count = platform.actions.length;

          return (
            <button
              key={platform.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${platform.id}`}
              aria-selected={isSelected}
              aria-controls={`panel-${platform.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => select(index)}
              onKeyDown={onKeyDown}
              style={brandVars(platform)}
              className={`flex flex-col items-start gap-1 rounded-xl border px-3.5 py-3 text-left backdrop-blur-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium_pink/60 ${
                isSelected
                  ? "brand-border bg-site-raised/90"
                  : "border-site-line bg-site-surface/70 hover:bg-site-raised/70"
              }`}
            >
              <span className="flex items-center gap-2">
                <span aria-hidden className="brand-bg h-2 w-2 shrink-0 rounded-full" />
                <span
                  className={`text-[0.95rem] font-bold tracking-tight ${
                    isSelected ? "brand-fg" : "text-site-text"
                  }`}
                >
                  {platform.name}
                </span>
              </span>
              <span className="text-[0.75rem] text-site-faint">
                {count} {count === 1 ? "trámite" : "trámites"}
              </span>
            </button>
          );
        })}
      </div>

      <section
        role="tabpanel"
        id={`panel-${selected.id}`}
        aria-labelledby={`tab-${selected.id}`}
        className="mt-6"
        style={brandVars(selected)}
      >
        <h2 className="brand-fg text-[1.1rem] font-bold tracking-tight">
          {selected.name}
        </h2>

        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {selected.actions.map((action) => (
            <li key={action.slug}>
              <Link
                href={`/${action.slug}`}
                className="group flex h-full items-start justify-between gap-3 rounded-2xl border border-site-line bg-site-surface/70 px-5 py-4 backdrop-blur-xl transition hover:bg-site-raised/80"
              >
                <span className="min-w-0">
                  <span className="block text-[0.95rem] font-semibold text-site-text">
                    {action.title}
                  </span>
                  <span className="mt-1 block text-[0.8rem] leading-snug text-site-faint">
                    {action.description}
                  </span>
                </span>
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  aria-hidden
                  className="mt-1 size-4 shrink-0 text-site-faint transition group-hover:translate-x-0.5 group-hover:text-premium_pink"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="m8 4 6 6-6 6" />
                </svg>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
