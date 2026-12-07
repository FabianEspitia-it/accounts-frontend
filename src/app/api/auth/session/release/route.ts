import { NextRequest, NextResponse } from "next/server";
import { ACCESS_TOKEN_COOKIE } from "@/lib/auth/constants";
import { fetchBackendApi } from "@/server/fetch-bff";

export const dynamic = "force-dynamic";

/**
 * La pestaña del revendedor se cierra (o recarga) y suelta la sesión para que
 * otra pestaña o equipo no tenga que esperar a que caduque el latido.
 *
 * Pasa por aquí y no directo al backend porque se llama con
 * `navigator.sendBeacon`, que no admite cabecera Authorization: el token se
 * toma de la cookie httpOnly.
 */
export async function POST(req: NextRequest) {
  const access = req.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  if (!access) return NextResponse.json({ ok: false }, { status: 401 });

  let tabId: unknown;
  try {
    tabId = (JSON.parse(await req.text()) as { tab_id?: unknown })?.tab_id;
  } catch {
    tabId = undefined;
  }
  if (typeof tabId !== "string" || !tabId) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  try {
    const upstream = await fetchBackendApi("/users/session/release", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${access}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ tab_id: tabId }),
    });
    return NextResponse.json({ ok: upstream.ok }, { status: upstream.status });
  } catch {
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}
