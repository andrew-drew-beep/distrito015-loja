import type { Metadata } from "next";

export const metadata: Metadata = { title: "Como funciona a encomenda" };

export default function ComoFunciona() {
  return (
    <div className="container">
      <article className="texto">
        <h1 className="display">Como funciona a encomenda</h1>
        <p>As peças marcadas como <strong>ORIGINAL</strong> são de outras marcas (Nike, adidas, NBA e outras). A Distrito015 compra a peça em loja oficial depois do seu pedido e envia para você.</p>
        <h2>Passo a passo</h2>
        <ul>
          <li>Você escolhe a peça, o tamanho e paga no site (Pix ou cartão).</li>
          <li>Com o pagamento aprovado, compramos a peça na loja oficial.</li>
          <li>A peça chega até nós, conferimos e postamos. O rastreio vai para o seu e-mail.</li>
        </ul>
        <h2>Prazo</h2>
        <p>
          <strong>Em Sorocaba, a entrega é no mesmo dia</strong>, com taxa de entrega. Nas peças originais sob encomenda, entregamos no mesmo
          dia em que a peça chega até nós.
        </p>
        <p>Fora de Sorocaba, cada produto mostra o prazo de postagem na própria página, e o prazo do frete é somado depois da postagem.</p>
        <h2>Se a peça acabar na loja oficial</h2>
        <p>Avisamos você e devolvemos 100% do valor pago, incluindo o frete, pelo mesmo meio de pagamento.</p>
        <h2>Autenticidade</h2>
        <p>Guardamos o comprovante de compra da loja oficial de cada pedido. <span className="preencher">confirmar com a marca</span></p>
      </article>
    </div>
  );
}
