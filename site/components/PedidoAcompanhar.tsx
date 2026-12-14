"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { VisaoPedido } from "@/lib/visao";
import { ROTULO_STATUS, type StatusPedido } from "@/lib/tipos";
import { brl } from "@/lib/formato";
import { waLinkPublico } from "@/lib/publico";

const TRILHA: StatusPedido[] = ["aguardando_pagamento", "pago", "encomendado", "postado", "entregue"];

export function PedidoAcompanhar({ inicial, token }: { inicial: VisaoPedido; token: string }) {
  const [p, setP] = useState(inicial);
  const [copiado, setCopiado] = useState(false);
  const [agora, setAgora] = useState(() => Date.now());

  useEffect(() => {
    if (p.status !== "aguardando_pagamento") return;
    const t = setInterval(async () => {
      const r = await fetch(`/api/pedidos/${p.id}?t=${token}`, { cache: "no-store" }).catch(() => null);
      if (r?.ok) setP(await r.json());
      setAgora(Date.now());
    }, 5000);
    const relogio = setInterval(() => setAgora(Date.now()), 1000);
    return () => {
      clearInterval(t);
      clearInterval(relogio);
    };
  }, [p.status, p.id, token]);

  const temRevenda = p.itens.some((i) => i.tipo === "revenda");
  const trilha = temRevenda ? TRILHA : TRILHA.filter((s) => s !== "encomendado");
  const idx = trilha.indexOf(p.status);
  const pix = p.pagamento.pix;
  const restaMs = pix?.expiraEm ? new Date(pix.expiraEm).getTime() - agora : null;
  const wa = waLinkPublico(`Oi! Sobre o pedido ${p.id}.`);

  async function aprovarDemo() {
    await fetch("/api/demo/aprovar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pedidoId: p.id, token }) });
    const r = await fetch(`/api/pedidos/${p.id}?t=${token}`, { cache: "no-store" });
    if (r.ok) setP(await r.json());
  }

  const titulo =
    p.status === "aguardando_pagamento"
      ? pix
        ? "Falta só o Pix."
        : "Aguardando pagamento."
      : p.status === "pago"
        ? "Garantiu a sua."
        : ROTULO_STATUS[p.status] + ".";

  return (
    <div className="checkout" style={{ paddingTop: 32 }}>
      <div style={{ display: "grid", gap: 16 }}>
        <section className="etapa">
          <span className="rotulo muted">Pedido {p.id}</span>
          <h1 className="display" style={{ fontSize: "var(--fs-h1)" }}>{titulo}</h1>
          {p.status === "pago" && (
            <p className="muted">
              Pagamento aprovado. {temRevenda ? "Agora compramos a peça original na loja oficial. " : ""}Você recebe o rastreio em {p.cliente.email} quando postarmos.
            </p>
          )}
          {(p.status === "recusado" || p.status === "expirado") && (
            <p className="aviso aviso--erro">
              {p.status === "expirado" ? "O Pix expirou sem pagamento." : "O pagamento foi recusado."} Monte a sacola de novo para tentar outra vez{wa ? " ou fale com a gente no WhatsApp" : ""}.
            </p>
          )}
          {p.pagamento.simulado && <p className="teste">PAGAMENTO SIMULADO — MODO DEMO</p>}
        </section>

        {p.status === "aguardando_pagamento" && pix && (
          <section className="etapa">
            <h2 className="rotulo">Pague com Pix</h2>
            <div className="pix">
              <div className="pix__qr">
                {pix.qrCodeBase64 ? <img src={`data:image/png;base64,${pix.qrCodeBase64}`} alt="QR Code Pix" /> : <span>QR de teste<br />(modo demo)</span>}
              </div>
              <div style={{ display: "grid", gap: 12 }}>
                <p className="muted" style={{ fontSize: 14 }}>Abra o app do banco, escolha Pix e escaneie o QR, ou copie o código.</p>
                <div className="pix__codigo">{pix.qrCode}</div>
                <button
                  className="btn btn--primario"
                  onClick={() => {
                    navigator.clipboard?.writeText(pix.qrCode).then(() => {
                      setCopiado(true);
                      setTimeout(() => setCopiado(false), 2500);
                    });
                  }}
                >
                  {copiado ? "Código copiado" : "Copiar código Pix"}
                </button>
                {restaMs !== null && restaMs > 0 && (
                  <p className="fraco mono" style={{ fontSize: 13 }}>
                    Vale por mais {Math.floor(restaMs / 60000)}:{String(Math.floor((restaMs % 60000) / 1000)).padStart(2, "0")}. Esta página atualiza sozinha.
                  </p>
                )}
                {p.pagamento.simulado && (
                  <button className="btn btn--secundario" onClick={aprovarDemo}>Simular Pix recebido</button>
                )}
              </div>
            </div>
          </section>
        )}

        <section className="etapa">
          <h2 className="rotulo">Andamento</h2>
          <ol className="status-linha" style={{ margin: 0, padding: 0 }}>
            {trilha.map((s, i) => (
              <li key={s} className={idx >= i ? "feito" : ""}>
                {ROTULO_STATUS[s]}
                {s === "postado" && p.rastreio && <> · rastreio <strong className="mono">{p.rastreio}</strong></>}
              </li>
            ))}
          </ol>
        </section>

        <section className="etapa">
          <h2 className="rotulo">Entrega</h2>
          <p className="muted" style={{ fontSize: 14 }}>
            {p.endereco.rua}, {p.endereco.numero} {p.endereco.complemento} — {p.endereco.bairro}, {p.endereco.cidade}/{p.endereco.uf} · {p.endereco.cep}
          </p>
          <p className="muted" style={{ fontSize: 14 }}>{p.frete.nome}{p.frete.prazoDias ? ` · ${p.frete.prazoDias} dias úteis após a postagem` : ""}</p>
        </section>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link className="btn btn--secundario" href="/loja">Continuar comprando</Link>
          {wa && <a className="btn btn--secundario" href={wa} target="_blank" rel="noopener">Falar no WhatsApp</a>}
        </div>
      </div>

      <aside className="checkout__resumo">
        <h2 className="rotulo">Itens</h2>
        {p.itens.map((i) => (
          <div key={`${i.slug}-${i.cor}-${i.tamanho}`} className="linha-total" style={{ fontSize: 14 }}>
            <span>{i.qtd}× {i.nome}<br /><span className="fraco">{i.cor} · {i.tamanho}</span></span>
            <span className="mono">{brl(i.precoUnitCentavos * i.qtd)}</span>
          </div>
        ))}
        <div className="linha-total"><span>Frete</span><span className="mono">{brl(p.freteCentavos)}</span></div>
        <div className="linha-total linha-total--grande"><span>Total</span><span className="mono">{brl(p.totalCentavos)}</span></div>
        {p.pagamento.metodo && (
          <p className="fraco" style={{ fontSize: 13 }}>
            {p.pagamento.metodo === "pix" ? "Pix" : p.pagamento.metodo === "cartao" ? `Cartão${p.pagamento.parcelas && p.pagamento.parcelas > 1 ? ` em ${p.pagamento.parcelas}x` : ""}` : "Outro meio"}
          </p>
        )}
        {p.temPrecoTeste && <span className="teste">PEDIDO COM VALORES DE TESTE</span>}
      </aside>
    </div>
  );
}
