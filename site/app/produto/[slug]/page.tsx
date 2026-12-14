import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { produtoPorSlug, produtosVisiveis } from "@/lib/catalogo";
import { loja } from "@/lib/config";
import { ProdutoDetalhe } from "@/components/ProdutoDetalhe";
import { CardProduto } from "@/components/CardProduto";
import { HistoriaEstampa } from "@/components/HistoriaEstampa";
import { TituloSecao } from "@/components/TituloSecao";

export function generateStaticParams() {
  return produtosVisiveis().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params;
  const p = produtoPorSlug(slug);
  if (!p) return {};
  return {
    title: p.nome,
    description: `${p.resumo} ${p.tipo === "revenda" ? "Original, sob encomenda." : "Linha própria Distrito015."}`,
    openGraph: { images: [p.imagens[1]?.src ?? p.imagens[0]?.src] },
  };
}

export default async function PaginaProduto(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const p = produtoPorSlug(slug);
  if (!p) notFound();
  const relacionados = produtosVisiveis().filter((x) => x.slug !== p.slug).slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.nome,
    brand: { "@type": "Brand", name: p.marca },
    description: p.resumo,
    image: p.imagens.filter((i) => !i.baixa).map((i) => `${loja.siteUrl}${i.src}`),
    offers: {
      "@type": "Offer",
      priceCurrency: "BRL",
      price: (p.precoCentavos / 100).toFixed(2),
      availability: "https://schema.org/PreOrder",
      url: `${loja.siteUrl}/produto/${p.slug}`,
    },
  };

  return (
    <>
      <div className="container">
        <nav className="migalha" aria-label="Você está em">
          <Link href="/">Início</Link>/<Link href="/loja">Loja</Link>/<span style={{ color: "var(--texto-2)" }}>{p.nome}</span>
        </nav>
        <ProdutoDetalhe
          p={p}
          demo={loja.modo === "demo"}
          parcelasSemJuros={loja.parcelasSemJuros}
          descontoPixPct={loja.descontoPixPct}
          descontoPixTeste={loja.descontoPixTeste}
        />
      </div>
      {p.historia && <HistoriaEstampa h={p.historia} demo={loja.modo === "demo"} />}
      <section className="secao" style={{ borderTop: "1px solid var(--linha)" }}>
        <div className="container">
          <div className="secao__topo">
            <TituloSecao>Também na Distrito</TituloSecao>
          </div>
          <div className="grade">
            {relacionados.map((r) => (
              <CardProduto key={r.slug} p={r} />
            ))}
          </div>
        </div>
      </section>
      {!p.precoTeste && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      )}
    </>
  );
}
