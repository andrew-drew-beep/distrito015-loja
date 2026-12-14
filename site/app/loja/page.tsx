import Link from "next/link";
import type { Metadata } from "next";
import { produtosVisiveis, revendaEmValidacao } from "@/lib/catalogo";
import { CardProduto } from "@/components/CardProduto";
import { GradeDensidade } from "@/components/GradeDensidade";

export const metadata: Metadata = { title: "Loja" };

const FILTROS = [
  { id: "todas", rotulo: "Todas" },
  { id: "distrito015", rotulo: "ULTRA · Distrito015" },
  { id: "originais", rotulo: "Originais" },
];

export default async function Loja(props: { searchParams: Promise<{ linha?: string }> }) {
  const { linha = "todas" } = await props.searchParams;
  const todos = produtosVisiveis();
  const lista = todos.filter((p) =>
    linha === "distrito015" ? p.tipo === "propria" : linha === "originais" ? p.tipo === "revenda" : true
  );
  const titulo = linha === "distrito015" ? "ULTRA" : linha === "originais" ? "Originais" : "Loja";
  return (
    <section className="secao" style={{ paddingTop: 40 }}>
      <div className="container">
        <div className="secao__topo" style={{ flexWrap: "wrap" }}>
          <div style={{ display: "grid", gap: 10 }}>
            <h1 className="display" style={{ fontSize: "var(--fs-h1)" }}>{titulo}</h1>
            {linha === "originais" && (
              <p className="muted">{lista.some(revendaEmValidacao) ? "As peças com selo Prévia aguardam referência oficial." : "Peças sob encomenda, compradas em lojas oficiais."}</p>
            )}
            {linha === "distrito015" && <p className="muted">A linha própria da Distrito015.</p>}
          </div>
          <nav className="filtros" aria-label="Filtrar">
            {FILTROS.map((f) => (
              <Link
                key={f.id}
                href={f.id === "todas" ? "/loja" : `/loja?linha=${f.id}`}
                className="chip rotulo"
                aria-current={linha === f.id ? "page" : undefined}
              >
                {f.rotulo}
              </Link>
            ))}
          </nav>
        </div>
        {lista.length ? (
          <GradeDensidade info={`${lista.length} ${lista.length === 1 ? "peça" : "peças"}`}>
            {lista.map((p, i) => (
              <CardProduto key={p.slug} p={p} prioridade={i < 4} />
            ))}
          </GradeDensidade>
        ) : (
          <p className="muted">Nenhuma peça disponível nesta seleção.</p>
        )}
      </div>
    </section>
  );
}
