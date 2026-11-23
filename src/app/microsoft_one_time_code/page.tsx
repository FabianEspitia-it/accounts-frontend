import { cookies } from "next/headers";
import { notFound } from "next/navigation";

import { ACCESS_TOKEN_COOKIE } from "@/lib/auth/constants";
import { accessTokenRole } from "@/lib/auth/is-access-token-valid";
import { canUsePlatform, findService } from "@/lib/services-catalog";

import MicrosoftOneTimeCodeScreen from "./MicrosoftOneTimeCodeScreen";

/** Solo para asesores y administradores: a los demás la ruta ni siquiera existe. */
export default async function MicrosoftOneTimeCodePage() {
  const cookieStore = await cookies();
  const role = accessTokenRole(cookieStore.get(ACCESS_TOKEN_COOKIE)?.value);

  if (!canUsePlatform(findService("microsoft_one_time_code").platform, role)) {
    notFound();
  }

  return <MicrosoftOneTimeCodeScreen />;
}
