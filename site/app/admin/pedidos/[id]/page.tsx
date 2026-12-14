import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { adminLiberado } from "@/lib/admin";
import { buscarPedido } from "@/lib/store";
import { loja } from "@/lib/config";
import { brl, formatarCpf, formatarTelefone } from "@/lib/formato";
import { ROTULO_STATUS } from "@/lib/tipos";

export const metadata: Metadata = { title: "Pedido", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminPedido(props: { params: Promise<{ id: string }>; searchParams: Promise<{ erro?: string }> }) {
  if (!(await adminLiberado())) redirect("/admin/entrar");
  const { id } = await props.params;
  const { erro } = await props.searchParams;
  const p = await buscarPedido(id);
  if (!p) notFound();
  const revenda = p.itens.filter((i) => i.tipo === "revenda");
  const waCliente = `https://wa.me/55${p.cliente.telefone}?text=${encodeURIComponent(`Oi ${p.cliente.nome.split(" ")[0]}! Aqui é da Distrito015, sobre o pedido ${p.id}.`)}`;
  const linkCliente = `${loja.siteUrl}/pedido/${p.id}?t=${p.tokenAcesso}`;
  // Lembrete manual de Pix no WhatsApp (o automático vai por e-mail).
  const pixPendente = p.status === "aguardando_pagamento" && p.pagamento.metodo === "pix";
  const waLembrete = `https://wa.me/55${p.cliente.telefone}?text=${encodeURIComponent(
    `Oi ${p.cliente.nome.split(" ")[0]}! Aqui é da Distrito015. Seu pedido ${p.id} tá reservado, falta só o Pix. É só abrir: ${linkCliente}`
  )}`;

  return (
    <div className="container admin">
      <Link href="/admin" className="muted">← Pedidos</Link>
      <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
        <h1 className="display" style={{ fontSize: "var(--fs-h2)" }}>{p.id}</h1>
        <span className={`status status--${p.status}`}>{ROTULO_STATUS[p.status]}</span>
        {p.pagamento.simulado && <span className="teste">PAGAMENTO SIMULADO</span>}
        {p.temPrecoTeste && <span className="teste">PREÇO DE TESTE</span>}
      </div>

      <div className="painel">
        <div style={{ display: "grid", gap: 16 }}>
          <div className="caixa">
            <h2 className="rotulo">Itens</h2>
            <table>
              <tbody>
                {p.itens.map((i, n) => (
                  <tr key={n}>
                    <td>
                      <strong>{i.qtd}× {i.nome}</strong> — {i.cor}, {i.tamanho}
                      <br />
                      <span className="fraco">{i.tipo === "revenda" ? `Revenda · ${i.marca} · ref. oficial: ${i.refOficial ?? "PENDENTE"}` : "Linha própria"}</span>
                    </td>
                    <td className="mono" style={{ textAlign: "right" }}>{brl(i.precoUnitCentavos * i.qtd)}</td>
                  </tr>
                ))}
                <tr><td>Frete · {p.frete.nome}{p.frete.prazoDias ? ` (${p.frete.prazoDias} d.u.)` : ""}</td><td className="mono" style={{ textAlign: "right" }}>{brl(p.freteCentavos)}</td></tr>
                {p.descontoCentavos > 0 && (
                  <tr><td>Desconto no Pix</td><td className="mono" style={{ textAlign: "right" }}>−{brl(p.descontoCentavos)}</td></tr>
                )}
                <tr><td><strong>Total</strong></td><td className="mono" style={{ textAlign: "right" }}><strong>{brl(p.totalCentavos)}</strong></td></tr>
              </tbody>
            </table>
            <p className="fraco" style={{ fontSize: 13 }}>
              Pagamento: {p.pagamento.metodo ?? "—"}{p.pagamento.parcelas ? ` · ${p.pagamento.parcelas}x` : ""} · MP {p.pagamento.mpPaymentId ?? "—"} ({p.pagamento.mpStatus ?? "—"}/{p.pagamento.mpStatusDetalhe ?? "—"})
            </p>
          </div>

          <div className="caixa">
            <h2 className="rotulo">Cliente e entrega</h2>
            <p>{p.cliente.nome} · CPF {formatarCpf(p.cliente.cpf)}</p>
            <p>{p.cliente.email} · <a className="link" href={waCliente} target="_blank" rel="noopener">{formatarTelefone(p.cliente.telefone)}</a></p>
            <p className="muted">{p.endereco.rua}, {p.endereco.numero} {p.endereco.complemento} — {p.endereco.bairro}, {p.endereco.cidade}/{p.endereco.uf} · CEP {p.endereco.cep}</p>
            <p className="fraco" style={{ fontSize: 13 }}>Link do cliente: <a className="link" href={linkCliente}>{linkCliente}</a></p>
            {pixPendente && (
              <p style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                <a className="btn btn--secundario btn--mini" href={waLembrete} target="_blank" rel="noopener">Lembrar do Pix no WhatsApp</a>
                <span className="fraco" style={{ fontSize: 13 }}>
                  {p.pagamento.lembreteEnviadoEm
                    ? `Lembrete por e-mail enviado em ${new Date(p.pagamento.lembreteEnviadoEm).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", timeStyle: "short" })}`
                    : "Lembrete por e-mail ainda não enviado"}
                </span>
              </p>
            )}
            {Object.keys(p.origem).length > 0 && <p className="fraco" style={{ fontSize: 13 }}>Origem: {Object.entries(p.origem).map(([k, v]) => `${k}=${v}`).join(" · ")}</p>}
          </div>

          <div className="caixa">
            <h2 className="rotulo">Histórico</h2>
            <ol className="status-linha" style={{ margin: 0, padding: 0 }}>
              {p.historico.map((h, n) => (
                <li key={n} className="feito">
                  <span className="mono fraco">{new Date(h.em).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}</span> · {ROTULO_STATUS[h.status]}{h.nota ? ` — ${h.nota}` : ""}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <form action={`/api/admin/pedidos/${p.id}`} method="post" className="caixa">
          <h2 className="rotulo">Operação</h2>
          {erro === "rastreio" && <p className="aviso aviso--erro">Informe o código de rastreio para marcar como postado.</p>}
          {revenda.length > 0 && (
            <div className="campo">
              <label htmlFor="compraOficial">Compra na loja oficial (nº do pedido / NF)</label>
              <input id="compraOficial" name="compraOficial" defaultValue={p.compraOficial ?? ""} placeholder="Ex.: Nike.com.br pedido 123456" />
            </div>
          )}
          <div className="campo">
            <label htmlFor="rastreio">Código de rastreio</label>
            <input id="rastreio" name="rastreio" defaultValue={p.rastreio ?? ""} />
          </div>
          <div className="campo">
            <label htmlFor="notaInterna">Nota interna</label>
            <input id="notaInterna" name="notaInterna" defaultValue={p.notaInterna ?? ""} />
          </div>
          <button className="btn btn--secundario btn--bloco" name="acao" value="salvar">Salvar</button>
          {revenda.length > 0 && (
            <button className="btn btn--secundario btn--bloco" name="acao" value="encomendado" disabled={p.status !== "pago"}>Marcar: comprado na loja oficial</button>
          )}
          <button className="btn btn--primario btn--bloco" name="acao" value="postado" disabled={!["pago", "encomendado"].includes(p.status)}>Marcar como postado (avisa o cliente)</button>
          <button className="btn btn--secundario btn--bloco" name="acao" value="entregue" disabled={p.status !== "postado"}>Marcar como entregue</button>
          <button className="btn btn--secundario btn--bloco" name="acao" value="cancelado" style={{ borderColor: "var(--erro)", color: "var(--erro)" }} disabled={["cancelado", "entregue", "reembolsado"].includes(p.status)}>Cancelar pedido</button>
          <p className="fraco" style={{ fontSize: 12 }}>Cancelar aqui não estorna o pagamento: faça o estorno no painel do Mercado Pago.</p>
        </form>
      </div>
    </div>
  );
}
