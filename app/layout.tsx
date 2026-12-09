import Link from "next/link";
import type { Metadata } from "next";
import { Brand } from "./brand";
import "./style.css";

export const metadata: Metadata = {
  title: { default: "ALInstante · Cobros CoDi por WhatsApp", template: "%s · ALInstante" },
  description: "Crea un cobro, comparte el enlace por WhatsApp y confirma el pago CoDi.",
  icons: { icon: "/icon.png" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="es-MX"><body>
    <header className="site-header"><div className="shell"><Brand /><nav className="header-nav" aria-label="Navegación principal"><Link className="header-help" href="/como-funciona">Cómo funciona</Link><Link className="header-help" href="/ayuda">Ayuda</Link><Link className="header-login" href="/login">Iniciar sesión <span aria-hidden="true">↗</span></Link></nav></div></header>
    {children}
  </body></html>;
}
