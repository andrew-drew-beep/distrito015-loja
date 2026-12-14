import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { adminLiberado } from "@/lib/admin";
import { demandaAviseMe, listarPedidos, persistenciaReal } from "@/lib/store";
import { catalogo } from "@/lib/catalogo";
import { integracoes, loja } from "@/lib/config";
import { brl } from "@/lib/formato";
import { ROTULO_STATUS, type StatusPedido } from "@/lib/tipos";

export const metadata: Metadata = { title: "Painel", robots: { index: false } };
export const dynamic = "force-dynamic";

const FILTROS: (StatusPedido | "todos")[] = ["todos", "pago", "encomendado", "postado", "aguardando_pagamento", "entregue", "cancelado"];

export default async function Admin(props: { searchParams: Promise<{ status?: string }> }) {
  if (!(await adminLiberado())) redirect("/admin/entrar");
  const { status } = await props.searchParams;
  const filtro = FILTROS.includes(status as StatusPedido) && status !== "todos" ? (status as StatusPedido) : undefined;
  const pedidos = await listarPedidos(filtro);
  const fila = pedidos.filter((p) => p.status === "pago" || p.status === "encomendado").length;
  const demanda = await demandaAviseMe().catch(() => []);
  const nomeDe = (slug: string) => catalogo.find((c) => c.slug === slug)?.nome ?? slug;
  const corDe = (slug: string, cor: string) => catalogo.find((c) => c.slug === slug)?.cores.find((x) => x.id === cor)?.nome ?? cor;

  return (
    <div className="container admin">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: 16, flexWrap: "wrap" }}>
        <div style={{ display: "grid", gap: 6 }}>
          <h1 className="display" style={{ fontSize: "var(--fs-h1)" }}>Pedidos</h1>
          <p className="muted">{fila} para separar/postar · {pedidos.length} no filtro</p>
        </div>
        {integracoes.adminSenha && (
          <form action="/api/admin/logout" method="post"><button className="btn btn--secundario">Sair</button></form>
        )}
      </div>
      {!persistenciaReal() && (
        <p className="aviso aviso--ouro">Banco não configurado: pedidos ficam na memória e somem ao reiniciar. Configure SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY.</p>
      )}
      {!integracoes.adminSenha && loja.modo === "demo" && <p className="aviso aviso--ouro">Painel aberto porque ADMIN_SENHA está vazio (só no modo demo).</p>}
      <nav className="filtros">
        {FILTROS.map((f) => (
          <Link key={f} href={f === "todos" ? "/admin" : `/admin?status=${f}`} className="chip rotulo" aria-current={(filtro ?? "todos") === f ? "page" : undefined}>
            {f === "todos" ? "Todos" : ROTULO_STATUS[f]}
          </Link>
        ))}
      </nav>
      <div style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr><th>Pedido</th><th>Data</th><th>Cliente</th><th>Itens</th><th>Total</th><th>Status</th></tr>
          </thead>
          <tbody>
            {pedidos.length === 0 && (
              <tr><td colSpan={6} className="muted">Nenhum pedido.</td></tr>
            )}
            {pedidos.map((p) => (
              <tr key={p.id}>
                <td><Link className="link" href={`/admin/pedidos/${p.id}`}>{p.id}</Link></td>
                <td className="mono">{new Date(p.criadoEm).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" })}</td>
                <td>{p.cliente.nome}<br /><span className="fraco">{p.endereco.cidade}/{p.endereco.uf}</span></td>
                <td>{p.itens.map((i) => `${i.qtd}× ${i.nome} (${i.cor}, ${i.tamanho})`).join(" · ")}</td>
                <td className="mono">{brl(p.totalCentavos)}{p.temPrecoTeste && <><br /><span className="teste">TESTE</span></>}</td>
                <td><span className={`status status--${p.status}`}>{ROTULO_STATUS[p.status]}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section style={{ display: "grid", gap: 12 }}>
        <h2 className="rotulo">Avise-me · demanda por tamanho esgotado</h2>
        <p className="fraco" style={{ fontSize: 13 }}>Pessoas esperando cada tamanho voltar. Use para decidir o que repor primeiro.</p>
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr><th>Peça</th><th>Cor</th><th>Tamanho</th><th>Pessoas</th><th>Último pedido</th></tr>
            </thead>
            <tbody>
              {demanda.length === 0 && (
                <tr><td colSpan={5} className="muted">Ninguém na lista ainda.</td></tr>
              )}
              {demanda.map((d) => (
                <tr key={`${d.slug}-${d.cor}-${d.tamanho}`}>
                  <td>{nomeDe(d.slug)}</td>
                  <td>{corDe(d.slug, d.cor)}</td>
                  <td><strong>{d.tamanho}</strong></td>
                  <td className="mono">{d.total}</td>
                  <td className="mono">{d.ultimo ? new Date(d.ultimo).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" }) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
