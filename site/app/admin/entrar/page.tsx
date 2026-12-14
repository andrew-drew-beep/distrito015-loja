import type { Metadata } from "next";

export const metadata: Metadata = { title: "Entrar no painel", robots: { index: false } };

export default async function Entrar(props: { searchParams: Promise<{ erro?: string }> }) {
  const { erro } = await props.searchParams;
  return (
    <div className="container" style={{ padding: "80px 0", display: "grid", justifyItems: "center" }}>
      <form action="/api/admin/login" method="post" className="etapa" style={{ width: "min(400px, 100%)" }}>
        <h1 className="rotulo">Painel Distrito015</h1>
        <div className="campo">
          <label htmlFor="senha">Senha</label>
          <input id="senha" name="senha" type="password" required autoComplete="current-password" />
        </div>
        {erro && <p className="campo__erro">Senha incorreta.</p>}
        <button className="btn btn--primario btn--bloco">Entrar</button>
      </form>
    </div>
  );
}
