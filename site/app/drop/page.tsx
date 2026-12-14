import type { Metadata } from "next";
import { Contador } from "@/components/Contador";
import { ListaEspera } from "@/components/ListaEspera";
import { CardProduto } from "@/components/CardProduto";
import { loja } from "@/lib/config";
import { produtosVisiveis } from "@/lib/catalogo";
import { Decodifica } from "@/components/Decodifica";
import { TituloSecao } from "@/components/TituloSecao";

export const metadata: Metadata = { title: "Drop ULTRA — Piloto", description: "O primeiro drop da Distrito015. Entre na lista." };
export const dynamic = "force-dynamic";

export default function Drop() {
  const data = loja.dropData ? new Date(loja.dropData) : null;
  const aoVivo = data ? data.getTime() <= Date.now() : false;
  const pecas = produtosVisiveis().filter((p) => p.linha === "ULTRA");

  return (
    <>
      <section className="hero">
        <div className="hero__brilho" aria-hidden />
        <div className="container hero__in">
          <div className="hero__texto" style={{ display: "grid", gap: 20 }}>
            <p className="rotulo hero__sobre" style={{ margin: 0 }}>Distrito015 apresenta</p>
            <h1 className="display" style={{ fontSize: "var(--fs-hero)" }}>
              <Decodifica texto="ULTRA" />
              <br />
              <em>
                <Decodifica texto="Piloto" duracao={900} />
              </em>
            </h1>
            {aoVivo ? (
              <p className="hero__sub" style={{ margin: 0 }}>O drop tá no ar. Enquanto durar.</p>
            ) : (
              <>
                <p className="hero__sub" style={{ margin: 0 }}>Nosso primeiro drop está chegando.</p>
                {data ? <Contador alvo={data.toISOString()} /> : <p className="rotulo" style={{ color: "var(--ouro-coroa)" }}>Data a anunciar</p>}
              </>
            )}
            {!aoVivo && (
              <div style={{ maxWidth: 520 }}>
                <ListaEspera drop="ultra-piloto" botao="Me avisa do drop" />
              </div>
            )}
          </div>
          <div className="hero__img">
            <img src="/cenas/ultra-piloto.webp" alt="Teaser ULTRA Piloto com o Brutto" style={{ objectPosition: "50% 45%" }} />
            <span className="marker hero__marker">Prepara o esquema.</span>
          </div>
        </div>
      </section>
      {(aoVivo || loja.modo === "demo") && pecas.length > 0 && (
        <section className="secao">
          <div className="container">
            <div className="secao__topo">
              <TituloSecao>{aoVivo ? "No ar" : "Peças da linha"}</TituloSecao>
            </div>
            <div className="grade">
              {pecas.map((p) => (
                <CardProduto key={p.slug} p={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
