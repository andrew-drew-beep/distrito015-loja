import type { Metadata } from "next";
import Link from "next/link";
import { LinkDrop } from "@/components/TransicaoDrop";

export const metadata: Metadata = { title: "Sobre" };

export default function Sobre() {
  return (
    <div className="container">
      <section className="secao" style={{ paddingTop: 48 }}>
        <div className="manifesto">
          <figure className="manifesto__img">
            <img src="/editorial/gangster-bastidores.webp" alt="Uma mão ajusta a manga da Gangster ao lado de fotos da campanha" width={1200} height={900} />
            <figcaption className="rotulo">Bastidores · Linha ULTRA</figcaption>
          </figure>
          <div className="manifesto__texto">
            <div className="manifesto__origem rotulo"><img src="/marca/coroa.png" alt="" /> Sorocaba · SP</div>
            <h1 className="display" style={{ fontSize: "var(--fs-h1)" }}>Da rua, pra rua.</h1>
            <p className="muted">
              A Distrito015 nasceu em Sorocaba. A rua é o ponto de partida para o jeito como escolhemos e apresentamos cada peça.
            </p>
            <p className="muted">
              A <strong style={{ color: "var(--texto)" }}>linha ULTRA</strong> estreia com a Gangster. Em{" "}
              <strong style={{ color: "var(--texto)" }}>Originais</strong>, reunimos a seleção de camisetas para revenda sob encomenda.
            </p>
            <p className="marker" style={{ fontSize: 22, color: "var(--azul-neon)", transform: "rotate(-4deg)" }}>Respeito é tudo.</p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link className="btn btn--primario" href="/loja">Ver peças</Link>
              <LinkDrop className="btn btn--secundario">Drop ULTRA</LinkDrop>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
