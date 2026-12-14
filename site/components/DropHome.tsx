import Link from "next/link";
import type { Drop } from "@/lib/drops";
import { opcoesPrevia, type ModoPreviaDrop } from "@/lib/previa-drop";
import { IconeSeta } from "./Icones";
import styles from "./DropHome.module.css";

export function HeroDrop({ drop, href, rotuloAcao, previa }: {
  drop: Drop; href: string; rotuloAcao: string; previa: boolean;
}) {
  return (
    <section className={styles.hero} aria-labelledby="hero-drop-titulo">
      <picture className={styles.arte}>
        {drop.banner && <source media="(max-width: 760px)" srcSet={drop.banner.celular} width={765} height={652} />}
        <img src={drop.banner?.desktop ?? drop.imagem} alt={drop.banner?.descricao ?? ""} fetchPriority="high" />
      </picture>
      <div className={`container ${styles.conteudo}`}>
        <p className="rotulo">Drop no ar {previa && <span className="teste">Prévia</span>}</p>
        <h1 id="hero-drop-titulo" className="display">{drop.nome}</h1>
        <Link href={href} className="btn btn--primario">{rotuloAcao} <IconeSeta size={16} /></Link>
      </div>
    </section>
  );
}

export function ControlesPreviaDrop({ modo }: { modo: ModoPreviaDrop | null }) {
  return (
    <nav className={styles.previa} aria-label="Prévia do drop">
      <div className={`container ${styles.previaIn}`}>
        <span className="rotulo">Prévia do drop</span>
        {opcoesPrevia.map(({ modo: opcao, rotulo }) => (
          <Link key={opcao} className="chip rotulo" href={`/?previa=${opcao}`} prefetch={false}
            aria-current={(modo ?? "normal") === opcao ? "page" : undefined}>
            {rotulo}
          </Link>
        ))}
      </div>
    </nav>
  );
}
