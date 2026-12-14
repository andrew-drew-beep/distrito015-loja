import Link from "next/link";
import { produtosVisiveis } from "@/lib/catalogo";
import { loja } from "@/lib/config";
import { dropAtual, dropNoAr } from "@/lib/drops";
import { CardProduto } from "@/components/CardProduto";
import { ListaEspera } from "@/components/ListaEspera";
import { DuasPortas } from "@/components/DuasPortas";
import { Decodifica } from "@/components/Decodifica";
import { HeroGangster } from "@/components/HeroGangster";
import { TituloSecao } from "@/components/TituloSecao";
import { IconeCadeado, IconeCaminhao, IconePix, IconeSeta, IconeTroca } from "@/components/Icones";
import { brl } from "@/lib/formato";

// Depende da hora (drop no ar ou não).
export const dynamic = "force-dynamic";

export default async function Home(props: { searchParams: Promise<{ previa?: string }> }) {
  const { previa } = await props.searchParams;
  const produtos = produtosVisiveis();
  const drop = dropNoAr();
  // No modo demo, /?previa=drop mostra como a home fica no dia do drop.
  const diaDeDrop = Boolean(drop) || (loja.modo === "demo" && previa === "drop");
  const dropDaVez = drop ?? dropAtual();
  // A faixa de condições só anuncia desconto e frete grátis quando a marca definiu os valores (não os de teste).
  const pixReal = Boolean(loja.descontoPixPct && !loja.descontoPixTeste);
  const freteGratisReal = Boolean(loja.freteGratisMinCentavos && !loja.freteGratisTeste);

  const beneficios = (
    <section className="beneficios" aria-label="Condições">
      <div className="container beneficios__in">
        <div className="beneficio">
          <IconePix />
          <div>
            <strong>{pixReal ? `${loja.descontoPixPct}% off no Pix` : "Pix na hora"}</strong>
            <span>QR e copia-e-cola no site</span>
          </div>
        </div>
        <div className="beneficio">
          <IconeCadeado />
          <div>
            <strong>Compra segura</strong>
            <span>Pagamento via Mercado Pago</span>
          </div>
        </div>
        <div className="beneficio">
          <IconeCaminhao />
          <div>
            <strong>{freteGratisReal ? `Frete grátis acima de ${brl(loja.freteGratisMinCentavos!)}` : "Frete na hora"}</strong>
            <span>Calcule pelo CEP no produto</span>
          </div>
        </div>
        <div className="beneficio">
          <IconeTroca />
          <div>
            <strong>Troca em 7 dias</strong>
            <span>Não serviu? A gente resolve</span>
          </div>
        </div>
      </div>
    </section>
  );

  // ---------- Dia de drop: a home vira a grade, sem banner ----------
  if (diaDeDrop && dropDaVez) {
    const doDrop = produtos.filter((p) => dropDaVez.pecas.includes(p.slug));
    const resto = produtos.filter((p) => !dropDaVez.pecas.includes(p.slug));
    return (
      <>
        <section className="aovivo" aria-label="Drop no ar">
          <div className="container aovivo__in">
            <span className="aovivo__ponto" aria-hidden />
            <strong className="rotulo">
              <Decodifica texto={`No ar · ${dropDaVez.nome}`} />
            </strong>
            <span className="muted aovivo__sub">Enquanto durar.</span>
            {!drop && <span className="teste">PRÉVIA DO MODO DROP</span>}
          </div>
        </section>
        <section className="secao" style={{ paddingTop: 24 }}>
          <div className="container">
            <div className="grade grade--drop">
              {[...doDrop, ...resto].map((p, i) => (
                <CardProduto key={p.slug} p={p} prioridade={i < 5} destaque={dropDaVez.pecas.includes(p.slug)} />
              ))}
            </div>
          </div>
        </section>
        {beneficios}
      </>
    );
  }

  // ---------- Dia comum ----------
  const gangster = produtos.find((p) => p.slug === "gangster");
  return (
    <>
      {gangster ? (
        <HeroGangster href={`/produto/${gangster.slug}`} />
      ) : (
        <section className="intro">
          <div className="container intro__in">
            <h1 className="display intro__titulo revela-linhas">
              <span className="revela-linhas__in">
                <span className="linha">Da rua,</span>
                <span className="linha">
                  pra <em>rua.</em>
                </span>
              </span>
            </h1>
            <div className="intro__lado">
              <p className="muted">Streetwear de Sorocaba — SP. Duas portas: a nossa linha e os originais que a rua veste.</p>
              <span className="marker intro__marker">Mais que roupas, é um movimento.</span>
            </div>
          </div>
        </section>
      )}

      <DuasPortas produtos={produtos} />

      {beneficios}

      <section className="secao">
        <div className="container">
          <div className="secao__topo">
            <TituloSecao>Peças</TituloSecao>
            <Link href="/loja" className="rotulo muted" style={{ display: "inline-flex", gap: 8, alignItems: "center" }}>
              Ver todas <IconeSeta size={16} />
            </Link>
          </div>
          <div className="grade">
            {produtos.slice(0, 8).map((p, i) => (
              <CardProduto key={p.slug} p={p} prioridade={i < 4} />
            ))}
          </div>
        </div>
      </section>

      <section className="secao" style={{ paddingTop: 0 }}>
        <div className="container manifesto">
          <figure className="manifesto__img manifesto__img--detalhe revela-img">
            <img src="/editorial/gangster-estampa.webp" alt="Detalhe da estampa da Gangster sobre o tecido preto" width={511} height={1024} loading="lazy" />
            <figcaption className="rotulo">Gangster · Linha ULTRA</figcaption>
          </figure>
          <div className="manifesto__texto">
            <div className="manifesto__origem rotulo"><img src="/marca/coroa.png" alt="" /> Sorocaba · SP</div>
            <h2 className="display revela-linhas">
              <span className="revela-linhas__in">
                <span className="linha">Mais que roupas.</span>
                <span className="linha">É identidade.</span>
              </span>
            </h2>
            <p className="muted revela">
              A Distrito015 nasceu em Sorocaba. Nossa linha ULTRA começa com a Gangster, com assinatura no peito e arte em destaque nas costas.
            </p>
            <div>
              <Link href="/sobre" className="btn btn--secundario">Conheça a marca</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="secao" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="lista">
            <div style={{ display: "grid", gap: 12 }}>
              <span className="rotulo" style={{ color: "var(--azul-neon)" }}>Prepara o esquema</span>
              <h2 className="display">
                <Decodifica texto="Drop ULTRA — Piloto" />
              </h2>
              <p className="muted">Entre na lista e fique sabendo do drop antes de todo mundo.</p>
              {loja.modo === "demo" && (
                <Link href="/?previa=drop" className="link" style={{ fontSize: 13 }}>
                  Ver a home no modo dia de drop (prévia)
                </Link>
              )}
            </div>
            <ListaEspera drop="ultra-piloto" />
          </div>
        </div>
      </section>
    </>
  );
}
