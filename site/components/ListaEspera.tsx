"use client";

import { useState } from "react";
import { formatarTelefone } from "@/lib/formato";

export function ListaEspera({ drop = "ultra-piloto", comWhats = true, botao = "Entrar na lista" }: { drop?: string; comWhats?: boolean; botao?: string }) {
  const [email, setEmail] = useState("");
  const [whats, setWhats] = useState("");
  const [estado, setEstado] = useState<"livre" | "enviando" | "ok" | "erro">("livre");
  const [msg, setMsg] = useState("");

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEstado("enviando");
    const r = await fetch("/api/lista-espera", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, whatsapp: whats, drop }),
    }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    if (r?.ok) setEstado("ok");
    else {
      setEstado("erro");
      setMsg(d.erro ?? "Sem conexão. Tenta de novo.");
    }
  }

  if (estado === "ok") return <p className="aviso aviso--ok">Tá na lista. Você fica sabendo antes de todo mundo.</p>;

  return (
    <form onSubmit={enviar} style={{ display: "grid", gap: 12 }}>
      <div className="form-linha">
        <div className="campo">
          <label htmlFor={`le-email-${drop}`}>E-mail</label>
          <input id={`le-email-${drop}`} type="email" required autoComplete="email" placeholder="voce@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        {comWhats && (
          <div className="campo">
            <label htmlFor={`le-wa-${drop}`}>WhatsApp (opcional)</label>
            <input id={`le-wa-${drop}`} inputMode="tel" autoComplete="tel" placeholder="(15) 99999-9999" value={whats} onChange={(e) => setWhats(formatarTelefone(e.target.value))} />
          </div>
        )}
      </div>
      <button className="btn btn--primario" disabled={estado === "enviando"}>
        {estado === "enviando" ? "Enviando…" : botao}
      </button>
      {estado === "erro" && <p className="campo__erro">{msg}</p>}
      <p className="fraco" style={{ fontSize: 12 }}>
        Usamos seu contato só para avisar de drops. Sai quando quiser. <a className="link" href="/privacidade">Privacidade</a>
      </p>
    </form>
  );
}
