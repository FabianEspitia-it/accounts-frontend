import type { CSSProperties } from "react";

import type { UserRole } from "@/lib/roles";

/**
 * Catálogo de plataformas y trámites.
 *
 * Es la única fuente de verdad: el inicio pinta esta lista y cada página de
 * trámite se identifica con su `slug`, así que el título que se ve en la
 * tarjeta y el que se ve dentro del trámite no pueden desincronizarse.
 */

export type PlatformId =
  | "netflix"
  | "disney"
  | "prime"
  | "hbo"
  | "universal"
  | "spotify"
  | "crunchyroll"
  | "microsoft"
  | "paramount"
  | "vix";

/** Qué devuelve el trámite: cambia cómo se muestra el resultado. */
export type ServiceResultKind = "code" | "link";

export type ServiceAction = {
  /** Coincide con la carpeta en `src/app`, sin la barra. */
  slug: string;
  /** Lo que el revendedor busca, escrito como lo diría. */
  title: string;
  /** Qué hace el trámite, en una línea. */
  description: string;
  kind: ServiceResultKind;
  /** Si está, solo esos roles ven el trámite. Sin él, lo ven todos. */
  roles?: UserRole[];
  /**
   * Advertencia que se muestra destacada antes de pedir y junto al resultado
   * (p. ej. cuánto dura el enlace). El manual la exige donde vence rápido.
   */
  warning?: string;
};

export type Platform = {
  id: PlatformId;
  /** Se pinta tal cual: es el nombre de la marca, no una etiqueta. */
  name: string;
  /**
   * Color de la marca; identifica la tarjeta y el trámite. Está elegido para
   * fondo oscuro.
   */
  color: string;
  /**
   * El mismo color bajado de luminosidad para fondo claro. Los de arriba se
   * quedan entre 1,3:1 y 3:1 sobre blanco — el verde de Spotify y el lima de
   * Universal+ directamente desaparecen.
   */
  colorLight: string;
  actions: ServiceAction[];
  /** Si está, solo esos roles ven la plataforma. Sin él, la ven todos. */
  roles?: UserRole[];
};

export const PLATFORMS: Platform[] = [
  {
    id: "netflix",
    name: "Netflix",
    color: "#ff4d4d",
    colorLight: "#c21818",
    actions: [
      {
        slug: "netflix_update_home",
        title: "Actualizar hogar",
        description: "Enlace para dejar este televisor como hogar de la cuenta.",
        kind: "link",
      },
      {
        slug: "netflix_temporal_access",
        title: "Código de viaje",
        description:
          "Acceso temporal para ver fuera del hogar, por unos días.",
        kind: "link",
      },
      {
        slug: "netflix_session_code",
        title: "Código de inicio de sesión",
        description: "El código que Netflix envió al correo de la cuenta.",
        kind: "code",
      },
      {
        slug: "netflix_verification_code",
        title: "Código de verificación",
        description: "El código de 6 dígitos que Netflix pide para verificar la cuenta.",
        kind: "code",
      },
      {
        slug: "netflix_password_reset",
        title: "Restablecer contraseña",
        description: "Enlace para cambiar la contraseña de la cuenta.",
        kind: "link",
      },
      {
        slug: "netflix_new_session",
        title: "Enlace de inicio de sesión",
        description: "Entra sin escribir la contraseña, desde el enlace.",
        kind: "link",
      },
    ],
  },
  {
    id: "disney",
    name: "Disney+",
    color: "#5b9cff",
    colorLight: "#1a5fd0",
    actions: [
      {
        slug: "disney_session_code",
        title: "Código de inicio de sesión",
        description: "El código de 6 dígitos que pide Disney+ al entrar.",
        kind: "code",
      },
      {
        slug: "disney_home_code",
        title: "Código de hogar",
        description: "El código para confirmar el hogar de la cuenta.",
        kind: "code",
      },
    ],
  },
  {
    id: "prime",
    name: "Prime Video",
    color: "#3fd8e8",
    colorLight: "#0b7c8a",
    actions: [
      {
        slug: "prime_session_code",
        title: "Código de inicio de sesión",
        description: "El código que Amazon envió al correo de la cuenta.",
        kind: "code",
      },
      {
        slug: "prime_password_help",
        title: "Ayuda con la contraseña",
        description: "El código que Amazon envía para cambiar la contraseña.",
        kind: "code",
        // El manual la deja solo para asesores: no aplica para revendedores.
        roles: ["advisor", "admin"],
      },
    ],
  },
  {
    id: "hbo",
    name: "HBO Max",
    color: "#b98cff",
    colorLight: "#6a3fc4",
    actions: [
      {
        slug: "hbo_session_code",
        title: "Código de inicio de sesión y de viaje",
        description: "El código que HBO Max envió al correo de la cuenta.",
        kind: "code",
      },
      {
        slug: "hbo_reset_password",
        title: "Restablecer contraseña",
        description: "Enlace para cambiar la contraseña de la cuenta.",
        kind: "link",
      },
    ],
  },
  {
    id: "universal",
    name: "Universal+",
    color: "#e2f04a",
    colorLight: "#6b7200",
    actions: [
      {
        slug: "universal_activation_code",
        title: "Código de activación",
        description: "El código para activar el dispositivo en Universal+.",
        kind: "code",
      },
    ],
  },
  {
    id: "spotify",
    name: "Spotify",
    color: "#1ed760",
    colorLight: "#0c7a36",
    actions: [
      {
        slug: "spotify_session_code",
        title: "Código de inicio de sesión",
        description: "El código que Spotify envió al correo de la cuenta.",
        kind: "code",
      },
      {
        slug: "spotify_password_reset",
        title: "Restablecimiento de contraseña",
        description: "Enlace para cambiar la contraseña de la cuenta.",
        kind: "link",
        roles: ["advisor", "admin"],
        warning:
          "Este enlace solo es válido durante 15 minutos. Úsalo o entrégalo de inmediato.",
      },
    ],
  },
  {
    id: "crunchyroll",
    name: "Crunchyroll",
    color: "#f47521",
    colorLight: "#a84a06",
    actions: [
      {
        slug: "crunchyroll_link",
        title: "Enlace de inicio de sesión",
        description: "Entra a Crunchyroll sin escribir la contraseña.",
        kind: "link",
      },
      {
        slug: "crunchyroll_password_reset",
        title: "Restablecimiento de contraseña",
        description: "Enlace para cambiar la contraseña de la cuenta.",
        kind: "link",
        roles: ["advisor", "admin"],
      },
    ],
  },
  {
    id: "microsoft",
    name: "Microsoft",
    color: "#4cc2ff",
    colorLight: "#0067b8",
    roles: ["advisor", "admin"],
    actions: [
      {
        slug: "microsoft_one_time_code",
        title: "Tu código de un solo uso",
        description: "El código que Microsoft envía para entrar a la cuenta.",
        kind: "code",
      },
    ],
  },
  {
    id: "paramount",
    name: "Paramount+",
    color: "#5b8cff",
    colorLight: "#0050d4",
    roles: ["advisor", "admin"],
    actions: [
      {
        slug: "paramount_password_reset",
        title: "Restablecimiento de contraseña",
        description: "Enlace para cambiar la contraseña de la cuenta.",
        kind: "link",
      },
      {
        slug: "paramount_sign_out",
        title: "Cerrar sesión",
        description: "Enlace para cerrar la sesión en los dispositivos (caduca en 10 minutos).",
        kind: "link",
      },
    ],
  },
  {
    id: "vix",
    name: "ViX",
    color: "#ff6a1f",
    colorLight: "#b83f00",
    roles: ["advisor", "admin"],
    actions: [
      {
        slug: "vix_password_reset",
        title: "Cambio de contraseña",
        description: "Enlace para cambiar la contraseña de la cuenta.",
        kind: "link",
      },
    ],
  },
];

function roleAllowed(roles: UserRole[] | undefined, role: UserRole | null): boolean {
  return !roles || (role !== null && roles.includes(role));
}

/**
 * Las plataformas que puede usar un rol, cada una solo con los trámites que
 * ese rol puede ver. Una plataforma sin trámites visibles no aparece.
 */
export function platformsForRole(role: UserRole | null): Platform[] {
  return PLATFORMS.filter((platform) => canUsePlatform(platform, role))
    .map((platform) => ({
      ...platform,
      actions: platform.actions.filter((action) => roleAllowed(action.roles, role)),
    }))
    .filter((platform) => platform.actions.length > 0);
}

export function canUsePlatform(platform: Platform, role: UserRole | null): boolean {
  return roleAllowed(platform.roles, role);
}

/** Si el rol puede abrir el trámite: su plataforma y el trámite mismo. */
export function canUseService(slug: string, role: UserRole | null): boolean {
  const { platform, action } = findService(slug);
  return canUsePlatform(platform, role) && roleAllowed(action.roles, role);
}

type ResolvedAction = {
  platform: Platform;
  action: ServiceAction;
};

const BY_SLUG = new Map<string, ResolvedAction>(
  PLATFORMS.flatMap((platform) =>
    platform.actions.map(
      (action) => [action.slug, { platform, action }] as const
    )
  )
);

/** Devuelve plataforma + trámite a partir del slug de la ruta. */
export function findService(slug: string): ResolvedAction {
  const found = BY_SLUG.get(slug);
  if (!found) {
    throw new Error(`Trámite desconocido: ${slug}`);
  }
  return found;
}

/**
 * Variables que leen las utilidades `.brand-fg` / `.brand-bg` de globals.css.
 * Se pasan las dos versiones y el CSS elige según el tema, así el servidor ya
 * pinta el color correcto sin esperar a que hidrate nada.
 */
export function brandVars(platform: Platform): CSSProperties {
  return {
    "--brand": platform.color,
    "--brand-light": platform.colorLight,
  } as CSSProperties;
}
