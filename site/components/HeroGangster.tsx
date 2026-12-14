import Link from "next/link";
import type { ReactNode } from "react";
import { IconeSeta } from "@/components/Icones";
import styles from "./HeroGangster.module.css";

export function HeroGangster({ href, children }: { href: string; children?: ReactNode }) {
  return (
    <section className={styles.hero} aria-labelledby="hero-gangster-titulo">
      <picture className={styles.imagem}>
        <source media="(max-width: 760px)" srcSet="/cenas/hero-gangster-mobile.webp" width={860} height={941} />
        <img
          src="/cenas/hero-gangster.webp"
          width={1672}
          height={941}
          alt="Imagem conceitual da camiseta Gangster preta, vista de costas"
          fetchPriority="high"
          decoding="async"
        />
      </picture>
      <div className={`container ${styles.conteudo}`}>
        <p className="rotulo">Linha ULTRA</p>
        <h1 id="hero-gangster-titulo" className={`display ${styles.titulo}`}>
          <span className={styles.linha}>
            <span>Da rua,</span>
          </span>
          <span className={styles.linha}>
            <span>pra rua.</span>
          </span>
        </h1>
        <Link href={href} className="btn btn--primario">
          Ver a Gangster <IconeSeta size={16} />
        </Link>
        {children}
      </div>
    </section>
  );
}
