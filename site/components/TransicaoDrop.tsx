"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { estadoDrop, type PeriodoDrop } from "@/lib/calendario-drop";
import type { ModoPreviaDrop } from "@/lib/previa-drop";
import { IconeFechar, IconeSeta } from "./Icones";
import styles from "./TransicaoDrop.module.css";

type DropDaLoja = PeriodoDrop & { slug: string; nome: string };

const ContextoDrop = createContext<{
  abrir: (href: string) => boolean;
  dropNoAr: () => boolean;
  simularNoAr: boolean;
  setSimularNoAr: (valor: boolean) => void;
} | null>(null);

export function useNavegacaoDrop() {
  return useContext(ContextoDrop);
}

export function TransicaoDrop({ periodos, dropDePrevia, children }: {
  periodos: DropDaLoja[]; dropDePrevia: string; children: ReactNode;
}) {
  const router = useRouter();
  const caminho = usePathname();
  const [destino, setDestino] = useState<string | null>(null);
  const [simularNoAr, setSimularNoAr] = useState(false);
  const [dropAtivo, setDropAtivo] = useState<DropDaLoja | undefined>();
  const chegou = destino !== null && caminho === "/drop";
  const aviso = simularNoAr ? periodos.find((drop) => drop.slug === dropDePrevia) : dropAtivo;

  useEffect(() => {
    let timer: number;
    function atualizar() {
      window.clearTimeout(timer);
      const agora = Date.now();
      setDropAtivo(periodos.find((drop) => estadoDrop(drop, agora) === "no-ar"));
      const proximasDatas = periodos.flatMap(({ inicio, fim, esgotado }) =>
        esgotado ? [] : [Date.parse(inicio ?? ""), Date.parse(fim ?? "")]
      );
      const proximaMudanca = Math.min(...proximasDatas.filter((data) => data > agora));
      if (Number.isFinite(proximaMudanca)) {
        timer = window.setTimeout(atualizar, Math.min(proximaMudanca - agora, 86_400_000));
      }
    }

    atualizar();
    window.addEventListener("pageshow", atualizar);
    document.addEventListener("visibilitychange", atualizar);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pageshow", atualizar);
      document.removeEventListener("visibilitychange", atualizar);
    };
  }, [periodos]);

  useEffect(() => {
    if (!destino || chegou) return;
    const abrir = window.setTimeout(() => router.push(destino), 230);
    const liberar = window.setTimeout(() => setDestino(null), 2_500);
    return () => {
      window.clearTimeout(abrir);
      window.clearTimeout(liberar);
    };
  }, [destino, chegou, router]);

  useEffect(() => {
    if (!chegou) return;
    const liberar = window.setTimeout(() => setDestino(null), 360);
    return () => window.clearTimeout(liberar);
  }, [chegou]);

  function abrir(href: string) {
    if (caminho === "/drop" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    if (!destino) setDestino(href);
    return true;
  }

  return (
    <ContextoDrop.Provider value={{ abrir, dropNoAr: () => periodos.some((drop) => estadoDrop(drop) === "no-ar"), simularNoAr, setSimularNoAr }}>
      {children}
      {aviso && caminho !== "/drop" && !caminho.startsWith("/admin") && (
        <AvisoDrop key={`${aviso.slug}:${aviso.inicio}:${simularNoAr}`} drop={aviso} previa={simularNoAr} />
      )}
      {destino && (
        <div aria-hidden="true" className={styles.cortina} data-transicao-drop={chegou ? "abrindo" : "cobrindo"}>
          <div className={`${styles.painel} ${chegou ? styles.abre : styles.cobre}`}>
            <img src="/marca/logo-inclinado.webp" alt="" width={580} height={90} />
          </div>
        </div>
      )}
    </ContextoDrop.Provider>
  );
}

function AvisoDrop({ drop, previa }: { drop: DropDaLoja; previa: boolean }) {
  const chave = previa ? `d015-drop-aviso:previa:${drop.slug}` : `d015-drop-aviso:${drop.slug}:${drop.inicio}`;
  const [fechado, setFechado] = useState(true);

  useEffect(() => {
    try { setFechado(sessionStorage.getItem(chave) === "1"); }
    catch { setFechado(false); }
  }, [chave]);

  function fechar() {
    setFechado(true);
    try { sessionStorage.setItem(chave, "1"); } catch { /* A sessão atual mantém o aviso fechado. */ }
  }

  if (fechado) return null;

  return (
    <aside className={styles.aviso} aria-label="Aviso do drop">
      <LinkDrop className={styles.avisoLink} previa={previa ? "drop" : undefined}>
        <div>
          <span className="rotulo">Drop no ar</span>
          <strong>{drop.nome}</strong>
        </div>
        <IconeSeta size={16} />
      </LinkDrop>
      <button type="button" className="icone-btn" onClick={fechar} aria-label="Dispensar aviso do drop">
        <IconeFechar size={16} />
      </button>
    </aside>
  );
}

export function LinkDrop({ previa, ...props }: Omit<ComponentProps<typeof Link>, "href" | "onNavigate" | "prefetch"> & {
  previa?: ModoPreviaDrop;
}) {
  const navegacao = useNavegacaoDrop();
  const modo = previa ?? (navegacao?.simularNoAr ? "drop" : undefined);
  const href = modo ? `/drop?previa=${modo}` : "/drop";
  return (
    <Link {...props} href={href} prefetch={false} onNavigate={(event) => {
      const noAr = modo ? modo === "drop" : navegacao?.dropNoAr();
      if (noAr && navegacao?.abrir(href)) event.preventDefault();
    }} />
  );
}
