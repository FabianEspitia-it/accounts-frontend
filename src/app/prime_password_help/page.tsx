import { cookies } from "next/headers";
import { notFound } from "next/navigation";

import { ACCESS_TOKEN_COOKIE } from "@/lib/auth/constants";
import { accessTokenRole } from "@/lib/auth/is-access-token-valid";
import { canUseService } from "@/lib/services-catalog";

import PrimePasswordHelpScreen from "./PrimePasswordHelpScreen";

/** Solo para asesores y administradores (manual): los revendedores no la ven. */
export default async function PrimePasswordHelpPage() {
  const cookieStore = await cookies();
  const role = accessTokenRole(cookieStore.get(ACCESS_TOKEN_COOKIE)?.value);

  if (!canUseService("prime_password_help", role)) {
    notFound();
  }

  return <PrimePasswordHelpScreen />;
}
