import Link from "next/link";
import { produtosVisiveis } from "@/lib/catalogo";
import { loja } from "@/lib/config";
import { dropNoAr, dropProgramado, dropUltraPiloto } from "@/lib/drops";
import { ANTECEDENCIA_CONTAGEM_DROP } from "@/lib/calendario-drop";
import { inicioPreviaDrop, modoPreviaDrop, mostrarControlesPrevia } from "@/lib/previa-drop";
import { CardProduto } from "@/components/CardProduto";
import { ListaEspera } from "@/components/ListaEspera";
import { DuasPortas } from "@/components/DuasPortas";
import { Decodifica } from "@/components/Decodifica";
import { HeroGangster } from "@/components/HeroGangster";
import { AgendaDrop } from "@/components/AgendaDrop";
import { ControlesPreviaDrop } from "@/components/DropHome";
import { TituloSecao } from "@/components/TituloSecao";
import { IconeCadeado, IconeCaminhao, IconePix, IconeSeta, IconeTroca } from "@/components/Icones";
import { brl } from "@/lib/formato";

// Depende da hora (drop no ar ou não).
export const dynamic = "force-dynamic";

export default async function Home(props: { searchParams: Promise<{ previa?: string }> }) {
  const { previa: solicitada } = await props.searchParams;
  const previa = modoPreviaDrop(solicitada);
  const agora = Date.now();
  const produtos = produtosVisiveis();
  const dataPrevia = previa === "drop" ? new Date(agora).toISOString() : inicioPreviaDrop(previa, agora);
  const campanha = previa
    ? (dataPrevia ? { ...dropUltraPiloto, inicio: dataPrevia, fim: null, esgotado: false } : null)
    : dropNoAr(agora) ?? dropProgramado(agora);
  const agenda = campanha?.inicio && Date.parse(campanha.inicio) - agora <= ANTECEDENCIA_CONTAGEM_DROP && (
    <AgendaDrop nome={campanha.nome} imagem={campanha.imagem} inicio={campanha.inicio} fim={campanha.fim} referencia={agora} previa={previa} />
  );
  const controles = mostrarControlesPrevia(previa) && <ControlesPreviaDrop modo={previa} />;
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
            <strong>{freteGratisReal ? `Frete grátis acima de ${brl(loja.freteGratisMinCentavos!)}` : "Entrega no mesmo dia"}</strong>
            <span>{freteGratisReal ? "Calcule pelo CEP no produto" : "Em Sorocaba · calcule pelo CEP"}</span>
          </div>
        </div>
        <div className="beneficio">
          <IconeTroca />
          <div>
            <strong>Devolução em 7 dias</strong>
            <span>Troca de tamanho conforme estoque</span>
          </div>
        </div>
      </div>
    </section>
  );

  const gangster = produtos.find((p) => p.slug === "gangster");
  return (
    <>
      {gangster ? (
        <HeroGangster href={`/produto/${gangster.slug}`}>{agenda}</HeroGangster>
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
              {agenda}
            </div>
          </div>
        </section>
      )}
      {controles}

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
            </div>
            <ListaEspera drop="ultra-piloto" />
          </div>
        </div>
      </section>
    </>
  );
}
