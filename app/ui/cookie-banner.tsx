"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const COOKIE_CONSENT_KEY = "alinstante_cookies_v1";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    try {
      if (!window.localStorage.getItem(COOKIE_CONSENT_KEY)) {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  function handleAccept() {
    if (!accepted) return;
    try {
      window.localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify({ acceptedAt: new Date().toISOString(), version: "1.0" }));
    } catch {
      // Ignore private browsing storage restrictions.
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <aside className="cookie-banner" role="dialog" aria-label="Aviso de cookies">
      <div className="cookie-copy">
        <strong>Uso de cookies técnicas</strong>
        <p>
          Usamos únicamente cookies esenciales de sesión y almacenamiento local para el modo demo, sin rastreadores
          publicitarios. Consulta nuestro{" "}
          <Link href="/privacidad">Aviso de Privacidad</Link> y{" "}
          <Link href="/terminos">Términos y Condiciones</Link>.
        </p>
        <label className="cookie-check">
          <input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} />
          <span>Acepto el uso de cookies técnicas esenciales y almacenamiento local.</span>
        </label>
      </div>
      <div className="cookie-actions">
        <button type="button" className="button cookie-accept" disabled={!accepted} onClick={handleAccept}>
          Aceptar cookies
        </button>
      </div>
    </aside>
  );
}
