"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { estadoDrop, type PeriodoDrop } from "@/lib/calendario-drop";
import type { ModoPreviaDrop } from "@/lib/previa-drop";
import styles from "./TransicaoDrop.module.css";

const ContextoDrop = createContext<{
  abrir: (href: string) => boolean;
  dropNoAr: () => boolean;
  simularNoAr: boolean;
  setSimularNoAr: (valor: boolean) => void;
} | null>(null);

export function useNavegacaoDrop() {
  return useContext(ContextoDrop);
}

export function TransicaoDrop({ periodos, children }: { periodos: PeriodoDrop[]; children: ReactNode }) {
  const router = useRouter();
  const caminho = usePathname();
  const [destino, setDestino] = useState<string | null>(null);
  const [simularNoAr, setSimularNoAr] = useState(false);
  const chegou = destino !== null && caminho === "/drop";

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
