"use client";

import { useEffect, useState } from "react";
import { Decodifica } from "./Decodifica";

const dois = (n: number) => String(n).padStart(2, "0");

export function Contador({ alvo }: { alvo: string }) {
  const fim = new Date(alvo).getTime();
  const [agora, setAgora] = useState<number | null>(null);
  useEffect(() => {
    setAgora(Date.now());
    const t = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const resta = Math.max(0, fim - (agora ?? fim));
  const d = Math.floor(resta / 86_400_000);
  const h = Math.floor((resta % 86_400_000) / 3_600_000);
  const m = Math.floor((resta % 3_600_000) / 60_000);
  const s = Math.floor((resta % 60_000) / 1000);
  const blocos: [string, string][] = [[dois(d), "dias"], [dois(h), "horas"], [dois(m), "min"], [dois(s), "seg"]];
  return (
    <div className="contador" role="timer" aria-label={`Faltam ${d} dias, ${h} horas e ${m} minutos`}>
      {blocos.map(([v, r], i) => (
        <span key={r} style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
          <span>
            {agora === null ? "--" : <Decodifica texto={v} duracao={500 + i * 180} />}
            <small>{r}</small>
          </span>
          {i < 3 && <i>:</i>}
        </span>
      ))}
    </div>
  );
}
