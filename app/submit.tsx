"use client";

import { useFormStatus } from "react-dom";

export function Submit({ children, pending }: { children: React.ReactNode; pending: string }) {
  const { pending: busy } = useFormStatus();
  return <button className="button" type="submit" disabled={busy}>{busy ? pending : children}</button>;
}
