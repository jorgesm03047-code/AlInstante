"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteNav() {
  const pathname = usePathname();
  const is = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav className="header-nav" aria-label="Navegación principal">
      <Link className="header-help" href="/como-funciona" aria-current={is("/como-funciona") ? "page" : undefined}>
        Cómo funciona
      </Link>
      <Link className="header-help" href="/ayuda" aria-current={is("/ayuda") ? "page" : undefined}>
        Ayuda
      </Link>
      <Link className="header-help" href="/demo" aria-current={is("/demo") ? "page" : undefined}>
        Demo
      </Link>
      <Link className="header-login" href="/login" aria-current={is("/login") ? "page" : undefined}>
        Iniciar sesión <span aria-hidden="true">↗</span>
      </Link>
    </nav>
  );
}

