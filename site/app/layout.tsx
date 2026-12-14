import type { Metadata, Viewport } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource/permanent-marker/400.css";
import "./globals.css";
import { Header } from "@/components/Header";
import { Rodape } from "@/components/Rodape";
import { SacolaProvider, type Regras, type ResumoCatalogo } from "@/components/Sacola";
import { Origem } from "@/components/Origem";
import { produtosVisiveis } from "@/lib/catalogo";
import { freteReal, loja, pagamentoReal } from "@/lib/config";
import { drops, dropUltraPiloto } from "@/lib/drops";
import { TransicaoDrop } from "@/components/TransicaoDrop";

export const metadata: Metadata = {
  metadataBase: new URL(loja.siteUrl),
  title: { default: "Distrito015 — Streetwear de Sorocaba", template: "%s · Distrito015" },
  description: "Da rua, pra rua. Streetwear de Sorocaba-SP: linha ULTRA e peças originais sob encomenda. Pix e cartão.",
  openGraph: { type: "website", locale: "pt_BR", siteName: "Distrito015", images: ["/cenas/hero-logo.webp"] },
};

export const viewport: Viewport = { themeColor: "#050507", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const resumo: ResumoCatalogo = Object.fromEntries(
    produtosVisiveis().map((p) => [
      p.slug,
      {
        nome: p.nome,
        marca: p.marca,
        tipo: p.tipo,
        precoCentavos: p.precoCentavos,
        precoTeste: p.precoTeste,
        imagem: p.imagens[0]?.src ?? "",
        cores: p.cores.map(({ id, nome }) => ({ id, nome })),
      },
    ])
  );

  const regras: Regras = {
    descontoPixPct: loja.descontoPixPct,
    descontoPixTeste: loja.descontoPixTeste,
    freteGratisMinCentavos: loja.freteGratisMinCentavos,
    freteGratisTeste: loja.freteGratisTeste,
  };

  const avisos = [
    "Compra segura · Pix e cartão",
    "Troca e devolução em até 7 dias",
    "Peças originais sob encomenda",
    "Da rua, pra rua · Sorocaba — SP",
  ];

  const demo = loja.modo === "demo";
  const periodos = drops.map(({ slug, nome, inicio, fim, esgotado }) => ({ slug, nome, inicio, fim, esgotado }));
  const pendentes = [!pagamentoReal() && "pagamento simulado", !freteReal() && "frete de teste"].filter(Boolean);

  return (
    // O vídeo de abertura marca o <html> antes da hidratação.
    <html lang="pt-BR" suppressHydrationWarning>
      <body>
        {demo && (
          <div className="faixa-demo">
            MODO DEMONSTRAÇÃO{pendentes.length ? ` · ${pendentes.join(" · ")}` : ""} · NENHUMA COBRANÇA É FEITA
          </div>
        )}
        <SacolaProvider catalogo={resumo} regras={regras}>
          <TransicaoDrop periodos={periodos} dropDePrevia={dropUltraPiloto.slug}>
            <div className="anuncio rotulo" aria-label="Avisos">
              <div className="anuncio__trilho">
                {[...avisos, ...avisos].map((a, i) => (
                  <span key={i} aria-hidden={i >= avisos.length}>{a}</span>
                ))}
              </div>
            </div>
            <Header />
            <main>{children}</main>
            <Rodape />
            <Origem />
          </TransicaoDrop>
        </SacolaProvider>
      </body>
    </html>
  );
}
