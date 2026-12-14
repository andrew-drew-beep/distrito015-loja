import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { imagensDaCor, produtoPorSlug, produtosVisiveis, revendaEmValidacao } from "@/lib/catalogo";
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
  const revendaPendente = revendaEmValidacao(p);
  const imagens = imagensDaCor(p, p.corPrincipal);
  const capa = imagens.find((i) => i.tipo === "costas") ?? imagens[0];
  return {
    title: p.nome,
    description: revendaPendente ? `${p.resumo} Modelo em validação.` : p.resumo,
    openGraph: capa ? { images: [{ url: capa.src, alt: capa.alt }] } : undefined,
    robots: p.precoTeste || revendaPendente ? { index: false, follow: true } : undefined,
  };
}

export default async function PaginaProduto(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const p = produtoPorSlug(slug);
  if (!p) notFound();
  const relacionados = produtosVisiveis().filter((x) => x.slug !== p.slug).slice(0, 4);
  const fotos = p.imagens.filter((i) => !i.origem).map((i) => `${loja.siteUrl}${i.src}`);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.nome,
    brand: { "@type": "Brand", name: p.marca },
    description: p.resumo,
    image: fotos.length ? fotos : undefined,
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
          key={p.slug}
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
      {!p.precoTeste && !revendaEmValidacao(p) && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      )}
    </>
  );
}
