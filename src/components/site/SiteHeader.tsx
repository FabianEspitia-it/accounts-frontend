import Image from "next/image";
import Link from "next/link";

import LogoutButton from "@/components/LogoutButton";
import { ThemeToggle } from "@/components/theme-toggle";
import SantaHat from "@/components/seasonal/SantaHat";

/**
 * Barra superior del sitio. Deliberadamente corta: el trabajo está debajo, no
 * aquí, así que solo lleva la marca (que vuelve al inicio) y la salida.
 */
export default function SiteHeader() {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-site-line/60 px-5 py-4 sm:px-8">
      <Link
        href="/"
        className="group inline-flex items-center gap-3 rounded-xl outline-none"
      >
        <span className="relative">
          <Image
            src="/images/premiummm-logo.png"
            alt=""
            width={36}
            height={36}
            className="h-9 w-9 object-contain"
          />
          <SantaHat className="-left-2 -top-3.5 w-7 -rotate-12" />
        </span>
        <span className="text-[1.05rem] font-bold tracking-tight text-premium_pink transition group-hover:text-premium_pink_hover">
          Accounts Premiummm
        </span>
        <span className="season-only rounded-full border border-xmas-green/30 bg-xmas-green/10 px-2.5 py-0.5 text-[0.72rem] font-semibold text-xmas-green max-sm:hidden">
          Felices fiestas
        </span>
      </Link>

      <div className="flex items-center gap-3">
        <ThemeToggle variant="site" />
        <LogoutButton />
      </div>
    </header>
  );
}
