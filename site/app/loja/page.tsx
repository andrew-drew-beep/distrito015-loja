import Link from "next/link";
import type { Metadata } from "next";
import { produtosVisiveis } from "@/lib/catalogo";
import { CardProduto } from "@/components/CardProduto";

export const metadata: Metadata = { title: "Loja" };

const FILTROS = [
  { id: "todas", rotulo: "Todas" },
  { id: "distrito015", rotulo: "Distrito015" },
  { id: "originais", rotulo: "Originais" },
];

export default async function Loja(props: { searchParams: Promise<{ linha?: string }> }) {
  const { linha = "todas" } = await props.searchParams;
  const todos = produtosVisiveis();
  const lista = todos.filter((p) =>
    linha === "distrito015" ? p.tipo === "propria" : linha === "originais" ? p.tipo === "revenda" : true
  );
  return (
    <section className="secao" style={{ paddingTop: 40 }}>
      <div className="container">
        <div className="secao__topo" style={{ flexWrap: "wrap" }}>
          <div style={{ display: "grid", gap: 10 }}>
            <h1 className="display" style={{ fontSize: "var(--fs-h1)" }}>Loja</h1>
            <p className="muted">
              {lista.length} {lista.length === 1 ? "peça" : "peças"}
              {linha === "originais" && " · originais compradas em loja oficial depois do seu pedido"}
            </p>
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
        <div className="grade">
          {lista.map((p, i) => (
            <CardProduto key={p.slug} p={p} prioridade={i < 4} />
          ))}
        </div>
      </div>
    </section>
  );
}
