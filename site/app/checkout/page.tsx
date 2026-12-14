import type { Metadata } from "next";
import { Checkout } from "@/components/Checkout";
import { integracoes, loja, pagamentoReal } from "@/lib/config";

export const metadata: Metadata = { title: "Finalizar compra", robots: { index: false } };
export const dynamic = "force-dynamic";

export default function PaginaCheckout() {
  return (
    <div className="container">
      <div style={{ padding: "32px 0 0", display: "grid", gap: 8 }}>
        <h1 className="display" style={{ fontSize: "var(--fs-h1)" }}>Finalizar compra</h1>
        <p className="muted">Sem cadastro. Você recebe a confirmação e o rastreio por e-mail.</p>
      </div>
      <Checkout pagamentoReal={pagamentoReal()} publicKey={integracoes.mpPublicKey} maxParcelas={loja.maxParcelas} />
    </div>
  );
}
