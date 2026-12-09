import type { Metadata } from "next";
import { Brand } from "./brand";
import { CookieBanner } from "./ui/cookie-banner";
import { PageTransition } from "./ui/page-transition";
import { SiteNav } from "./ui/site-nav";
import "./style.css";

export const metadata: Metadata = {
  title: { default: "ALInstante · Cobros CoDi por WhatsApp", template: "%s · ALInstante" },
  description: "Crea un cobro, comparte el enlace por WhatsApp y confirma el pago CoDi.",
  icons: { icon: "/icon.png" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX">
      <body>
        <header className="site-header">
          <div className="shell">
            <Brand />
            <SiteNav />
          </div>
        </header>
        <PageTransition>{children}</PageTransition>
        <CookieBanner />
      </body>
    </html>
  );
}
