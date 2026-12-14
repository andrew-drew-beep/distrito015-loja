import Link from "next/link";
import { Brutto } from "@/components/Brutto";

export default function NaoEncontrado() {
  return (
    <div className="container" style={{ padding: "96px 0", display: "grid", gap: 24, justifyItems: "center", textAlign: "center" }}>
      <h1 className="display" style={{ fontSize: "var(--fs-h1)" }}>Essa rua não existe.</h1>
      <Brutto fala="Procurei por tudo e não achei essa página. Bora voltar pra loja?" tamanho={96} />
      <Link className="btn btn--primario" href="/loja">Voltar pra loja</Link>
    </div>
  );
}
