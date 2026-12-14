import Link from "next/link";
import { produtosVisiveis } from "@/lib/catalogo";
import { CardProduto } from "@/components/CardProduto";
import { ListaEspera } from "@/components/ListaEspera";
import { IconeCadeado, IconeCaminhao, IconePix, IconeSeta, IconeTroca } from "@/components/Icones";

export default function Home() {
  const produtos = produtosVisiveis();
  const proprias = produtos.filter((p) => p.tipo === "propria");

  return (
    <>
      <section className="hero">
        <div className="hero__brilho" aria-hidden />
        <div className="container hero__in">
          <div className="hero__texto">
            <p className="rotulo hero__sobre">Streetwear · Sorocaba — SP</p>
            <h1 className="display">
              Da rua,
              <br />
              pra <em>rua.</em>
            </h1>
            <p className="hero__sub">
              Mais que uma camiseta: a linha ULTRA da Distrito015 e peças originais das marcas que a rua veste, sob encomenda.
            </p>
            <div className="hero__ctas">
              <Link href="/loja" className="btn btn--primario">
                Ver peças <IconeSeta size={18} />
              </Link>
              <Link href="/drop" className="btn btn--secundario">
                Drop ULTRA
              </Link>
            </div>
          </div>
          <div className="hero__img">
            <img src="/cenas/hero-logo.webp" alt="Logo Distrito015 com coroa, iluminado em azul" fetchPriority="high" />
            <span className="marker hero__marker">
              Mais que roupas,
              <br />é um movimento.
            </span>
          </div>
        </div>
      </section>

      <section className="beneficios" aria-label="Condições">
        <div className="container beneficios__in">
          <div className="beneficio">
            <IconePix />
            <div>
              <strong>Pix na hora</strong>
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
              <strong>Frete na hora</strong>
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

      <section className="secao">
        <div className="container">
          <div className="secao__topo">
            <h2 className="secao__titulo display">Peças</h2>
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

      {proprias.length > 0 && (
        <section className="secao" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="ultra">
              <div className="ultra__texto">
                <span className="rotulo" style={{ color: "var(--ouro-coroa)" }}>Linha própria · ULTRA</span>
                <h2 className="display">Uma nova era começa.</h2>
                <p className="muted" style={{ maxWidth: 420 }}>
                  Peças desenhadas pela Distrito015: arte grande nas costas, assinatura pequena na frente, etiqueta ULTRA e patch West
                  Universe na barra.
                </p>
                <div>
                  <Link href={`/produto/${proprias[0].slug}`} className="btn btn--secundario">
                    Ver {proprias[0].nome} <IconeSeta size={18} />
                  </Link>
                </div>
              </div>
              <div className="ultra__img">
                <img src={`/produtos/${proprias[0].slug}/close.webp`} alt={`Detalhe da estampa da ${proprias[0].nome}`} loading="lazy" />
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="secao" style={{ paddingTop: 0 }}>
        <div className="container manifesto">
          <div className="manifesto__img">
            <img src="/cenas/brutto.webp" alt="Brutto, o gnomo da Distrito015" loading="lazy" />
          </div>
          <div className="manifesto__texto">
            <span className="rotulo muted">Sobre a Distrito015</span>
            <h2 className="display">Mais que roupas. É identidade.</h2>
            <p className="muted">
              Não é só sobre roupas. É sobre atitude, identidade e pertencimento. É a rua que nos veste, é a gente que faz acontecer.
            </p>
            <ul className="manifesto__lista">
              <li>Respeito é tudo</li>
              <li>Sonhos, disciplina, resultados</li>
              <li>Distrito 015: Sorocaba — SP</li>
            </ul>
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
              <h2 className="display">Drop ULTRA — Piloto</h2>
              <p className="muted">Entre na lista e fique sabendo do drop antes de todo mundo.</p>
            </div>
            <ListaEspera drop="ultra-piloto" />
          </div>
        </div>
      </section>
    </>
  );
}
