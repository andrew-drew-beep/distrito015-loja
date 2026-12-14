import type { Metadata } from "next";
import Link from "next/link";
import { ListaEspera } from "@/components/ListaEspera";
import { CardProduto } from "@/components/CardProduto";
import { loja } from "@/lib/config";
import { dropNoAr, dropProgramado, dropUltraPiloto, estadoDrop } from "@/lib/drops";
import { inicioPreviaDrop, modoPreviaDrop } from "@/lib/previa-drop";
import { produtosVisiveis } from "@/lib/catalogo";
import { Decodifica } from "@/components/Decodifica";
import { TituloSecao } from "@/components/TituloSecao";
import { HeroDrop } from "@/components/DropHome";

const dataBrasilia = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo", dateStyle: "long", timeStyle: "short",
});

export const metadata: Metadata = { title: "Drop ULTRA — Piloto", description: "O primeiro drop da Distrito015. Entre na lista." };
export const dynamic = "force-dynamic";

export default async function Drop({ searchParams }: { searchParams: Promise<{ previa?: string }> }) {
  const previa = modoPreviaDrop((await searchParams).previa);
  const agora = Date.now();
  const ativo = previa === "drop" ? dropUltraPiloto : previa ? null : dropNoAr(agora);
  const drop = ativo ?? (previa ? dropUltraPiloto : dropProgramado(agora) ?? dropUltraPiloto);
  const estado = estadoDrop(drop, agora);
  const data = previa ? inicioPreviaDrop(previa, agora) : estado === "em-breve" ? drop.inicio : null;
  const encerrado = !previa && estado === "encerrado";
  const catalogo = produtosVisiveis();
  const pecas = drop.pecas.map((slug) => catalogo.find((p) => p.slug === slug)).filter((p) => p !== undefined);
  const destaque = pecas[0];
  const grade = pecas.length > 0 && (
    <section className="secao">
      <div className="container">
        <div className="secao__topo">
          <TituloSecao>{ativo ? "Peças do drop" : "Peças da linha"}</TituloSecao>
        </div>
        <div className="grade">
          {pecas.map((p, i) => <CardProduto key={p.slug} p={p} prioridade={Boolean(ativo) && i < 4} destaque={Boolean(ativo)} />)}
        </div>
      </div>
    </section>
  );

  if (ativo) {
    return (
      <>
        <HeroDrop drop={ativo} href={destaque ? `/produto/${destaque.slug}` : "/loja"}
          rotuloAcao={destaque?.slug === "gangster" ? "Ver a Gangster" : destaque ? "Ver a peça" : "Ver a loja"}
          previa={previa === "drop"} />
        {grade}
      </>
    );
  }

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
            {!encerrado && (
              <>
                <p className="hero__sub" style={{ margin: 0 }}>{previa ? "Prévia do lançamento" : "Nosso primeiro drop está chegando."}</p>
                <p className="rotulo" style={{ color: "var(--ouro-coroa)" }}>
                  {data ? <time dateTime={data}>{dataBrasilia.format(new Date(data))} · Brasília</time> : "Data a anunciar"}
                </p>
                <div style={{ maxWidth: 520 }}>
                  <ListaEspera drop={drop.slug} botao="Me avisa do drop" />
                </div>
              </>
            )}
          </div>
          <div className="hero__img">
            <img src={drop.imagem} alt={`Vista da peça de ${drop.nome}`} width={511} height={864} />
          </div>
        </div>
      </section>
      {loja.modo === "demo" && grade}
    </>
  );
}
