import type { Metadata } from "next";
import Link from "next/link";
import { catalogo } from "@/lib/catalogo";
import { loja } from "@/lib/config";
import { dropAtual, drops, dropsEncerrados, estadoDrop, type Drop } from "@/lib/drops";
import { Brutto } from "@/components/Brutto";
import { Decodifica } from "@/components/Decodifica";

export const metadata: Metadata = { title: "Arquivo de drops", description: "Os drops da Distrito015 que já passaram." };
export const dynamic = "force-dynamic";

const data = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "short", year: "numeric" }) : null;

function CartaoDrop({ d, previa = false }: { d: Drop; previa?: boolean }) {
  const pecas = d.pecas.map((s) => catalogo.find((p) => p.slug === s)).filter((p) => p !== undefined);
  return (
    <article className="drop-arq revela">
      <div className="drop-arq__img">
        <img src={d.imagem} alt={`Imagem do drop ${d.nome}`} loading="lazy" />
        <span className="drop-arq__carimbo display" aria-hidden>
          <Decodifica texto="ESGOTADO" />
        </span>
      </div>
      <div className="drop-arq__info">
        <span className="rotulo fraco">{d.linha}{data(d.fim ?? d.inicio) ? ` · ${data(d.fim ?? d.inicio)}` : ""}</span>
        <h2 className="card__nome" style={{ fontSize: 18 }}>{d.nome}</h2>
        <span className="sr-only">Esgotado.</span>
        <ul className="drop-arq__pecas">
          {pecas.map((p) => (
            <li key={p.slug}>
              <Link href={`/produto/${p.slug}`} title={p.nome}>
                <img src={p.imagens.find((i) => i.tipo === "costas")?.src} alt={p.nome} loading="lazy" />
              </Link>
            </li>
          ))}
        </ul>
        {previa && <span className="teste">PRÉVIA (MODO DEMO): ASSIM O DROP APARECE QUANDO ENCERRAR</span>}
      </div>
    </article>
  );
}

export default function Arquivo() {
  const encerrados = dropsEncerrados();
  const proximo = dropAtual();
  const demo = loja.modo === "demo";
  return (
    <section className="secao" style={{ paddingTop: 40 }}>
      <div className="container" style={{ display: "grid", gap: 32 }}>
        <div style={{ display: "grid", gap: 10 }}>
          <h1 className="display" style={{ fontSize: "var(--fs-h1)" }}>Arquivo</h1>
          <p className="muted">Os drops que já passaram. Quem viu, viu.</p>
        </div>

        {encerrados.length > 0 ? (
          <div className="arquivo">
            {encerrados.map((d) => (
              <CartaoDrop key={d.slug} d={d} />
            ))}
          </div>
        ) : (
          <div className="arquivo-vazio">
            <Brutto
              tamanho={96}
              fala={
                <>
                  Nenhum drop encerrado ainda. {proximo ? <>O primeiro é o <strong>{proximo.nome}</strong>.</> : null}
                </>
              }
            />
            {proximo && (
              <Link className="btn btn--primario" href="/drop">
                {estadoDrop(proximo) === "no-ar" ? "Tá no ar: ver drop" : "Entrar na lista do drop"}
              </Link>
            )}
          </div>
        )}

        {demo && encerrados.length === 0 && drops[0] && (
          <div className="arquivo">
            <CartaoDrop d={drops[0]} previa />
          </div>
        )}
      </div>
    </section>
  );
}
