import { cookies } from "next/headers";
import { notFound } from "next/navigation";

import { ACCESS_TOKEN_COOKIE } from "@/lib/auth/constants";
import { accessTokenRole } from "@/lib/auth/is-access-token-valid";
import { canUseService } from "@/lib/services-catalog";

import ParamountPasswordResetScreen from "./ParamountPasswordResetScreen";

/** Solo para asesores y administradores: a los demás la ruta ni siquiera existe. */
export default async function ParamountPasswordResetPage() {
  const cookieStore = await cookies();
  const role = accessTokenRole(cookieStore.get(ACCESS_TOKEN_COOKIE)?.value);

  if (!canUseService("paramount_password_reset", role)) {
    notFound();
  }

  return <ParamountPasswordResetScreen />;
}
