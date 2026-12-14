import Link from "next/link";

export default function NaoEncontrado() {
  return (
    <div className="container" style={{ padding: "96px 0", display: "grid", gap: 20, justifyItems: "center", textAlign: "center" }}>
      <img src="/cenas/brutto.webp" alt="Brutto, o gnomo da Distrito015" style={{ width: 220, border: "1px solid var(--linha)" }} />
      <h1 className="display" style={{ fontSize: "var(--fs-h1)" }}>Essa rua não existe.</h1>
      <p className="muted">O Brutto procurou e não achou essa página.</p>
      <Link className="btn btn--primario" href="/loja">Voltar pra loja</Link>
    </div>
  );
}
