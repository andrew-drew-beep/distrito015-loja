import Link from "next/link";
import { revendaEmValidacao, type Produto } from "@/lib/catalogo";
import { Decodifica } from "./Decodifica";
import { IconeSeta } from "./Icones";

const conta = (n: number) => `${n} ${n === 1 ? "peça" : "peças"}`;

/** "Nike, adidas e NBA", a partir das marcas que estão no ar. */
function marcas(ps: Produto[]) {
  const nomes = [...new Set(ps.flatMap((p) => p.marca.split(" · ")[0].split(" × ").map((m) => m.trim())))];
  if (nomes.length <= 1) return nomes.join("");
  return `${nomes.slice(0, -1).join(", ")} e ${nomes[nomes.length - 1]}`;
}

/**
 * Duas entradas do mesmo peso: a linha própria (ULTRA) e os originais sob encomenda.
 * Separa o que a Distrito015 produz do que ela revende.
 */
export function DuasPortas({ produtos }: { produtos: Produto[] }) {
  const proprias = produtos.filter((p) => p.tipo === "propria");
  const originais = produtos.filter((p) => p.tipo === "revenda");
  const emValidacao = originais.some(revendaEmValidacao);
  const destaque = proprias[0];
  const vitrine = ["lakers-kobe", "chicago", "nike"]
    .map((s) => originais.find((p) => p.slug === s))
    .filter((p): p is Produto => Boolean(p));
  const fotosOriginais = (vitrine.length ? vitrine : originais.slice(0, 3)).flatMap((p) => {
    const costas = p.imagens.find((i) => i.tipo === "costas" && i.cor === p.corPrincipal);
    return costas ? [costas.src] : [];
  });

  return (
    <section className="portas" aria-label="Escolha a linha">
      <Link href="/loja?linha=distrito015" className="porta porta--ultra" data-decodifica-alvo>
        <div className="porta__palco revela-zoom" aria-hidden>
          {destaque && <img src={destaque.imagens.find((i) => i.tipo === "costas")?.src} alt="" className="porta__peca" />}
          <img src="/marca/coroa.png" alt="" className="porta__coroa" />
        </div>
        <div className="porta__texto">
          <span className="rotulo porta__sobre">Linha própria · Distrito015</span>
          <h2 className="display porta__titulo">
            <Decodifica texto="ULTRA" gatilho="ambos" />
          </h2>
          <p>A linha ULTRA estreia com a Gangster.</p>
          <span className="porta__cta rotulo">
            Ver a linha <IconeSeta size={16} />
          </span>
        </div>
        <span className="porta__conta rotulo">{conta(proprias.length)}</span>
      </Link>

      <Link href="/loja?linha=originais" className="porta porta--originais" data-decodifica-alvo>
        <div className="porta__palco revela-zoom" aria-hidden>
          <div className="porta__leque">
            {fotosOriginais.map((src) => (
              <img key={src} src={src} alt="" />
            ))}
          </div>
        </div>
        <div className="porta__texto">
          <span className="rotulo porta__sobre">{emValidacao ? "Catálogo em validação" : "Sob encomenda · loja oficial"}</span>
          <h2 className="display porta__titulo">
            <Decodifica texto={emValidacao ? "REVENDA" : "ORIGINAIS"} gatilho="ambos" />
          </h2>
          <p>{emValidacao ? `Prévias de ${marcas(originais)} para a seleção de revenda.` : "Compramos na loja oficial depois do seu pedido."}</p>
          <span className="porta__cta rotulo">
            {originais.length ? "Ver peças" : "Em breve"} <IconeSeta size={16} />
          </span>
        </div>
        <span className="porta__conta rotulo">{conta(originais.length)}</span>
      </Link>
    </section>
  );
}
