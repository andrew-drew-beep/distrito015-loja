"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const dois = (n: number) => String(n).padStart(2, "0");

export function Contador({ alvo, referencia, aoTerminar }: { alvo: string; referencia: number; aoTerminar?: string }) {
  const fim = Date.parse(alvo);
  const router = useRouter();
  const [relogio, setRelogio] = useState({ referencia, agora: referencia });
  const agora = relogio.referencia === referencia ? relogio.agora : referencia;
  useEffect(() => {
    const inicio = performance.now();
    const intervalo = window.setInterval(() => {
      const instante = referencia + performance.now() - inicio;
      setRelogio({ referencia, agora: instante });
      if (instante < fim) return;
      window.clearInterval(intervalo);
      if (aoTerminar) router.replace(aoTerminar, { scroll: false });
      else router.refresh();
    }, 1000);
    return () => window.clearInterval(intervalo);
  }, [referencia, fim, aoTerminar, router]);
  const resta = Math.max(0, Math.ceil((fim - agora) / 1000));
  const d = Math.floor(resta / 86_400);
  const h = Math.floor((resta % 86_400) / 3_600);
  const m = Math.floor((resta % 3_600) / 60);
  const s = resta % 60;
  const blocos: [string, string][] = [[dois(d), "dias"], [dois(h), "horas"], [dois(m), "min"], [dois(s), "seg"]];
  return (
    <div className="contador" role="timer" aria-label={`Faltam ${d} dias, ${h} horas, ${m} minutos e ${s} segundos`}>
      {blocos.map(([v, r]) => (
        <span key={r}>{v}<small>{r}</small></span>
      ))}
    </div>
  );
}
