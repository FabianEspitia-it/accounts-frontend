import { cookies } from "next/headers";
import { notFound } from "next/navigation";

import { ACCESS_TOKEN_COOKIE } from "@/lib/auth/constants";
import { accessTokenRole } from "@/lib/auth/is-access-token-valid";
import { canUseService } from "@/lib/services-catalog";

import ParamountSignOutScreen from "./ParamountSignOutScreen";

/** Solo para asesores y administradores: a los demás la ruta ni siquiera existe. */
export default async function ParamountSignOutPage() {
  const cookieStore = await cookies();
  const role = accessTokenRole(cookieStore.get(ACCESS_TOKEN_COOKIE)?.value);

  if (!canUseService("paramount_sign_out", role)) {
    notFound();
  }

  return <ParamountSignOutScreen />;
}
