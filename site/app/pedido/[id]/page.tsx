import type { Metadata } from "next";
import Link from "next/link";
import { buscarPedido } from "@/lib/store";
import { sincronizarComMP } from "@/lib/pedidos";
import { visaoPublica } from "@/lib/visao";
import { PedidoAcompanhar } from "@/components/PedidoAcompanhar";
import { loja } from "@/lib/config";

export const metadata: Metadata = { title: "Seu pedido", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function PaginaPedido(props: { params: Promise<{ id: string }>; searchParams: Promise<{ t?: string }> }) {
  const { id } = await props.params;
  const { t } = await props.searchParams;
  let p = await buscarPedido(id);
  if (!p || !t || p.tokenAcesso !== t) {
    return (
      <div className="container texto">
        <h1 className="display">Pedido não encontrado</h1>
        <p>Use o link do e-mail de confirmação. <Link className="link" href="/">Voltar ao início</Link></p>
      </div>
    );
  }
  if (p.status === "aguardando_pagamento" && p.pagamento.mpPaymentId) {
    p = (await sincronizarComMP(id).catch(() => null)) ?? p;
  }
  return (
    <div className="container">
      <PedidoAcompanhar inicial={visaoPublica(p)} token={t} pixMin={loja.pixExpiraMin} lembreteMin={loja.pixLembreteMin} />
    </div>
  );
}
