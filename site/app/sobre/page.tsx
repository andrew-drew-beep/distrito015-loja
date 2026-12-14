import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Sobre" };

export default function Sobre() {
  return (
    <div className="container">
      <section className="secao" style={{ paddingTop: 48 }}>
        <div className="manifesto">
          <div className="manifesto__img"><img src="/cenas/brutto.webp" alt="Brutto, o gnomo da Distrito015" /></div>
          <div className="manifesto__texto">
            <span className="rotulo muted">Sobre a Distrito015</span>
            <h1 className="display" style={{ fontSize: "var(--fs-h1)" }}>Da rua, pra rua.</h1>
            <p className="muted">
              A Distrito015 nasceu em Sorocaba. Não é só sobre roupas: é sobre atitude, identidade e pertencimento. É a rua que nos veste,
              é a gente que faz acontecer.
            </p>
            <p className="muted">
              Duas frentes: a <strong style={{ color: "var(--texto)" }}>linha ULTRA</strong>, com peças desenhadas pela marca, e as{" "}
              <strong style={{ color: "var(--texto)" }}>originais</strong> — camisetas das marcas que a rua veste, compradas em loja oficial
              sob encomenda.
            </p>
            <p className="marker" style={{ fontSize: 22, color: "var(--azul-neon)", transform: "rotate(-4deg)" }}>Respeito é tudo.</p>
            <blockquote style={{ margin: 0, borderLeft: "2px solid var(--azul-015)", paddingLeft: 16, color: "var(--texto-2)", fontSize: 15 }}>
              Me chamam de Brutto. Sou o gnomo da Distrito015. Vivo na rua, falo pouco, observo tudo e carrego no olhar o que muitos não
              veem. Não é só um mascote. Eu sou a essência da marca.
            </blockquote>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link className="btn btn--primario" href="/loja">Ver peças</Link>
              <Link className="btn btn--secundario" href="/drop">Drop ULTRA</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
