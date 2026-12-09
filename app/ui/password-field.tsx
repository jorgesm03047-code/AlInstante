"use client";

import { useState } from "react";

export function PasswordField({
  label = "Contraseña",
  name = "password",
  autoComplete = "current-password",
  minLength,
  maxLength,
  ariaDescribedBy,
  placeholder,
}: {
  label?: string;
  name?: string;
  autoComplete?: string;
  minLength?: number;
  maxLength?: number;
  ariaDescribedBy?: string;
  placeholder?: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <label>
      {label}
      <span className="password-field">
        <input
          required
          type={visible ? "text" : "password"}
          name={name}
          autoComplete={autoComplete}
          minLength={minLength}
          maxLength={maxLength}
          aria-describedby={ariaDescribedBy}
          placeholder={placeholder}
        />
        <button
          type="button"
          className="password-toggle"
          aria-pressed={visible}
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? "Ocultar" : "Mostrar"}
        </button>
      </span>
    </label>
  );
}

