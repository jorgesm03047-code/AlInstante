"use client";
import { useRouter } from "next/navigation";
import { useEffect,useState } from "react";

export function Refresh() {
  const router = useRouter();
  useEffect(()=>{
    const timer=setInterval(()=>{if(document.visibilityState==="visible") router.refresh()},5000);
    return ()=>clearInterval(timer);
  },[router]);
  return null;
}
export function Share({url,whatsapp}:{url:string;whatsapp:string}) {
  const [notice,setNotice]=useState("");
  return <div className="share"><a href={whatsapp} target="_blank" rel="noreferrer">Enviar cobro por WhatsApp ↗</a>
    <button className="secondary" onClick={async()=>{
      try { await navigator.clipboard.writeText(url); setNotice("Enlace copiado"); }
      catch { setNotice(url); }
    }}>Copiar enlace</button><span aria-live="polite">{notice}</span></div>;
}
