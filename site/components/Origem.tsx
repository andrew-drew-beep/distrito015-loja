"use client";

import { useEffect } from "react";

/** Guarda utm_* e a página de entrada na sessão, para saber de onde veio cada pedido. */
export function Origem() {
  useEffect(() => {
    try {
      if (sessionStorage.getItem("d015_origem")) return;
      const u = new URL(location.href);
      const o: Record<string, string> = { entrada: u.pathname };
      u.searchParams.forEach((v, k) => {
        if (k.startsWith("utm_")) o[k] = v.slice(0, 80);
      });
      if (document.referrer) o.referencia = new URL(document.referrer).hostname;
      sessionStorage.setItem("d015_origem", JSON.stringify(o));
    } catch {}
  }, []);
  return null;
}
