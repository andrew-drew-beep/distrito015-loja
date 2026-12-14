import type { Metadata } from "next";
import Link from "next/link";
import { Contador } from "@/components/Contador";
import { ListaEspera } from "@/components/ListaEspera";
import { CardProduto } from "@/components/CardProduto";
import { loja } from "@/lib/config";
import { dropUltraPiloto, estadoDrop } from "@/lib/drops";
import { inicioPreviaDrop, modoPreviaDrop } from "@/lib/previa-drop";
import { produtosVisiveis } from "@/lib/catalogo";
import { Decodifica } from "@/components/Decodifica";
import { TituloSecao } from "@/components/TituloSecao";

export const metadata: Metadata = { title: "Drop ULTRA — Piloto", description: "O primeiro drop da Distrito015. Entre na lista." };
export const dynamic = "force-dynamic";

export default async function Drop({ searchParams }: { searchParams: Promise<{ previa?: string }> }) {
  const previa = modoPreviaDrop((await searchParams).previa);
  const agora = Date.now();
  const estado = estadoDrop(dropUltraPiloto, agora);
  const data = previa ? inicioPreviaDrop(previa, agora) : estado === "em-breve" ? dropUltraPiloto.inicio : null;
  const aoVivo = previa ? previa === "drop" : estado === "no-ar";
  const encerrado = !previa && estado === "encerrado";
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
            {encerrado && (
              <Link href="/arquivo" className="link">Drop encerrado · Ver no Arquivo</Link>
            )}
            {aoVivo && (
              <p className="hero__sub" style={{ margin: 0 }}>O drop tá no ar. Enquanto durar.</p>
            )}
            {!aoVivo && !encerrado && (
              <>
                <p className="hero__sub" style={{ margin: 0 }}>{previa ? "Prévia do lançamento" : "Nosso primeiro drop está chegando."}</p>
                {data ? <Contador alvo={data} referencia={agora} aoTerminar={previa ? "/drop?previa=drop" : undefined} /> : <p className="rotulo" style={{ color: "var(--ouro-coroa)" }}>Data a anunciar</p>}
              </>
            )}
            {!aoVivo && !encerrado && (
              <div style={{ maxWidth: 520 }}>
                <ListaEspera drop="ultra-piloto" botao="Me avisa do drop" />
              </div>
            )}
          </div>
          <div className="hero__img">
            <img src={dropUltraPiloto.imagem} alt="Camiseta Gangster preta no cabide, vista de costas" width={511} height={864} />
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
