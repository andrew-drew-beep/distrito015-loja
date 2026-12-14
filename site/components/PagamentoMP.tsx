"use client";

import { initMercadoPago, Payment } from "@mercadopago/sdk-react";
import { useState } from "react";

let iniciado = false;

type Props = {
  publicKey: string;
  totalCentavos: number;
  email: string;
  maxParcelas: number;
  /** O método é escolhido antes: o Brick abre só com ele e com o valor certo (Pix tem desconto). */
  metodo: "pix" | "cartao";
  enviar: (formData: Record<string, unknown>) => Promise<void>;
};

/** Payment Brick do Mercado Pago: Pix (QR no site) ou cartão (à vista enquanto maxParcelas = 1), sem sair da loja. */
export default function PagamentoMP({ publicKey, totalCentavos, email, maxParcelas, metodo, enviar }: Props) {
  if (!iniciado) {
    initMercadoPago(publicKey, { locale: "pt-BR" });
    iniciado = true;
  }
  const [pronto, setPronto] = useState(false);
  const [erro, setErro] = useState("");

  return (
    <div style={{ display: "grid", gap: 12 }}>
      {!pronto && <p className="muted">Carregando formas de pagamento…</p>}
      {erro && <p className="aviso aviso--erro">{erro}</p>}
      <Payment
        initialization={{ amount: totalCentavos / 100, payer: { email } }}
        customization={{
          paymentMethods:
            metodo === "pix" ? { bankTransfer: ["pix"] } : { creditCard: "all", maxInstallments: maxParcelas },
          visual: {
            style: {
              theme: "dark",
              customVariables: {
                baseColor: "#0542F4",
                formBackgroundColor: "#0B0C11",
                inputBackgroundColor: "#101118",
                textPrimaryColor: "#F2F3F5",
                textSecondaryColor: "#A3A8B3",
                outlinePrimaryColor: "#23252E",
                errorColor: "#E5484D",
                successColor: "#3DD68C",
                borderRadiusSmall: "2px",
                borderRadiusMedium: "2px",
                borderRadiusLarge: "2px",
              },
            },
          },
        }}
        onReady={() => setPronto(true)}
        onError={(e) => {
          console.error(e);
          setErro("Não foi possível carregar o pagamento. Atualize a página.");
        }}
        onSubmit={async ({ formData }) => {
          setErro("");
          await enviar(formData as unknown as Record<string, unknown>);
        }}
      />
    </div>
  );
}
