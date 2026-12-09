import type { Metadata } from "next";
import "./style.css";

export const metadata: Metadata = {title:"ALInstante · Cobros CoDi",description:"Envía cobros CoDi por WhatsApp.", icons: {icon:"/icon.png"}};
export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="es-MX"><body><header className="shell"><a className="brand" href="/"><img src="/icon.png" width="30" height="28" alt=""/>AL<span>Instante</span></a><span>Cobros CoDi</span></header>{children}</body></html>;
}
