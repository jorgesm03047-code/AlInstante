import Link from "next/link";
import { Brand } from "./brand";

export function SiteFooter() {
  return (
    <footer className="wrap site-footer">
      <Brand />
      <nav aria-label="Enlaces del sitio">
        <Link href="/como-funciona">Cómo funciona</Link>
        <Link href="/ayuda">Ayuda</Link>
        <Link href="/terminos">Términos y Condiciones</Link>
        <Link href="/privacidad">Aviso de Privacidad</Link>
        <Link href="/login">Acceso para comercios</Link>
      </nav>
    </footer>
  );
}
