"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useSacola } from "./Sacola";
import { IconeFechar, IconeMenu, IconeSacola, IconeWhats } from "./Icones";
import { waLinkPublico } from "@/lib/publico";
import { LinkDrop } from "./TransicaoDrop";

const NAV = [
  { href: "/", rotulo: "Início" },
  { href: "/loja", rotulo: "Loja" },
  { href: "/drop", rotulo: "Drop ULTRA" },
  { href: "/arquivo", rotulo: "Arquivo" },
  { href: "/sobre", rotulo: "Sobre" },
];

function LinksNavegacao({ caminho }: { caminho: string }) {
  return NAV.map(({ href, rotulo }) => {
    const atual = (href === "/" ? caminho === "/" : caminho.startsWith(href)) ? "page" : undefined;
    return href === "/drop"
      ? <LinkDrop key={href} aria-current={atual}>{rotulo}</LinkDrop>
      : <Link key={href} href={href} aria-current={atual}>{rotulo}</Link>;
  });
}

export function Header() {
  const s = useSacola();
  const caminho = usePathname();
  const [menu, setMenu] = useState(false);
  useEffect(() => setMenu(false), [caminho]);
  const wa = waLinkPublico("Oi! Vim pelo site da Distrito015.");

  return (
    <>
      <header className="header">
        <div className="container header__in">
          <button className="icone-btn header__menu" onClick={() => setMenu((m) => !m)} aria-label="Menu" aria-expanded={menu}>
            {menu ? <IconeFechar /> : <IconeMenu />}
          </button>
          <Link href="/" className="header__logo" aria-label="Distrito015 — início">
            <img src="/marca/logo-inclinado.webp" alt="Distrito015" width={580} height={90} />
          </Link>
          <nav className="header__nav rotulo" aria-label="Principal">
            <LinksNavegacao caminho={caminho} />
          </nav>
          <div className="header__acoes">
            {wa && (
              <a className="icone-btn so-desktop" href={wa} target="_blank" rel="noopener" aria-label="WhatsApp">
                <IconeWhats />
              </a>
            )}
            <button className="icone-btn" onClick={s.abrir} aria-label={`Sacola, ${s.quantidade} itens`} data-alvo-sacola>
              <span key={s.pulo} className={s.pulo > 0 ? "sacola-icone sacola-icone--pulo" : "sacola-icone"}>
                <IconeSacola />
              </span>
              {s.pronta && s.quantidade > 0 && (
                <span key={`n${s.pulo}`} className={`contador-sacola${s.pulo > 0 ? " contador-sacola--pulo" : ""}`}>{s.quantidade}</span>
              )}
            </button>
          </div>
        </div>
      </header>
      {menu && (
        <nav className="menu-mobile" aria-label="Menu">
          <LinksNavegacao caminho={caminho} />
          <Link href="/trocas-e-devolucoes">Trocas</Link>
          {wa && (
            <a href={wa} target="_blank" rel="noopener">
              WhatsApp
            </a>
          )}
        </nav>
      )}
    </>
  );
}
