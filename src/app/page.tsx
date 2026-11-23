import { cookies } from "next/headers";

import SiteBackdrop from "@/components/site/SiteBackdrop";
import SiteHeader from "@/components/site/SiteHeader";
import PlatformPicker from "@/components/site/PlatformPicker";
import { ACCESS_TOKEN_COOKIE } from "@/lib/auth/constants";
import { accessTokenRole } from "@/lib/auth/is-access-token-valid";

/** Soporte del equipo, para cuando un trámite no da lo que se espera. */
const WHATSAPP_URL = "https://wa.me/573209902636";

export default async function Home() {
  const cookieStore = await cookies();
  const role = accessTokenRole(cookieStore.get(ACCESS_TOKEN_COOKIE)?.value);

  return (
    <div className="min-h-screen">
      <SiteBackdrop />
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl px-5 pb-16 pt-10 sm:px-8 sm:pt-14">
        <h1 className="text-[2.1rem] font-extrabold leading-[1.05] tracking-tight text-site-text sm:text-[2.7rem]">
          Códigos y accesos
        </h1>
        <p className="mt-3 max-w-[46ch] text-[1.05rem] leading-relaxed text-site-muted">
          Elige la plataforma y el trámite. Escribe el correo de la cuenta y te
          devolvemos el código listo para copiar.
        </p>

        <PlatformPicker role={role} />
      </main>
    </div>
  );
}
