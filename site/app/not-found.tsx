import Link from "next/link";

export default function NaoEncontrado() {
  return (
    <section className="container vazio vazio--pagina">
      <h1 className="display">Página não encontrada</h1>
      <Link className="btn btn--primario" href="/loja">Voltar pra loja</Link>
    </section>
  );
}
