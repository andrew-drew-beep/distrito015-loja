import Link from "next/link";
import type { Produto } from "@/lib/catalogo";
import { loja } from "@/lib/config";
import { brl } from "@/lib/formato";
import { precoPix } from "@/lib/precos";

export function CardProduto({ p, prioridade = false, destaque = false }: { p: Produto; prioridade?: boolean; destaque?: boolean }) {
  const frente = p.imagens.find((i) => i.tipo === "frente");
  const costas = p.imagens.find((i) => i.tipo === "costas");
  const seloClasse = p.selo === "ÚLTIMAS UNIDADES" ? "selo selo--ouro" : p.selo === "ESGOTADO" ? "selo selo--cinza" : "selo";
  const pct = loja.descontoPixPct;
  return (
    <Link href={`/produto/${p.slug}`} className={`card${destaque ? " card--destaque" : ""}`}>
      <div className="card__midia">
        {p.selo && <span className={seloClasse}>{p.selo}</span>}
        {p.tipo === "revenda" && <span className="tag-original">ORIGINAL</span>}
        {frente && <img src={frente.src} alt={frente.alt} loading={prioridade ? "eager" : "lazy"} />}
        {costas && <img src={costas.src} alt="" aria-hidden loading="lazy" />}
      </div>
      <div className="card__info">
        <span className="card__marca rotulo">{p.linha ? `${p.marca} · ${p.linha}` : p.marca}</span>
        <h3 className="card__nome">{p.nome}</h3>
        <span className="card__cores" aria-label={`Cores: ${p.cores.map((c) => c.nome).join(", ")}`}>
          {p.cores.map((c) => (
            <i key={c.id} style={{ background: c.hex }} title={c.nome} />
          ))}
        </span>
        <div className="card__preco">
          <strong className="mono">{brl(p.precoCentavos)}</strong>
          {p.precoTeste && <span className="teste">PREÇO DE TESTE</span>}
        </div>
        {pct ? (
          <span className="card__pix mono">
            {brl(precoPix(p.precoCentavos, pct))} no Pix
          </span>
        ) : null}
      </div>
    </Link>
  );
}
