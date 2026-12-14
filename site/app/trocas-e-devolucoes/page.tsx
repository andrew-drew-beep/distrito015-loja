import type { Metadata } from "next";
import { loja, waLink } from "@/lib/config";

export const metadata: Metadata = { title: "Trocas e devoluções" };

const P = ({ c }: { c: string }) => <span className="preencher">{c}</span>;

export default function Trocas() {
  const wa = waLink("Oi! Quero solicitar troca/devolução do pedido ");
  return (
    <div className="container">
      <article className="texto">
        <h1 className="display">Trocas e devoluções</h1>
        <p>Vale para todas as peças do site, da linha Distrito015 e das originais sob encomenda.</p>

        <h2>Desistência em até 7 dias</h2>
        <p>
          Você pode desistir da compra em até 7 dias corridos a partir do recebimento, sem precisar justificar (Código de Defesa do
          Consumidor, art. 49). Devolvemos todos os valores pagos, incluindo o frete, pelo mesmo meio de pagamento.
        </p>

        <h2>Troca de tamanho</h2>
        <p>
          O estoque é pequeno, então a troca de tamanho depende de termos o tamanho que você precisa. Chame a gente no WhatsApp antes de
          devolver a peça: se o tamanho estiver disponível, fazemos a troca; se não, você pode desistir da compra dentro dos 7 dias e
          devolvemos o valor.
        </p>
        <p>
          A peça precisa voltar sem uso, com etiqueta. Prazo para pedir troca: <P c="dado ainda não disponível — definir com a marca" />.
          Frete da troca: <P c="regra a definir" />.
        </p>
        <p>Em peças originais sob encomenda, a troca depende de a loja oficial ainda ter o tamanho. Se não tiver, devolvemos o valor.</p>

        <h2>Defeito</h2>
        <p>Produto com defeito: avise em até 90 dias após o recebimento (CDC, art. 26). Trocamos ou devolvemos o valor.</p>

        <h2>Como pedir</h2>
        <ul>
          <li>Informe o número do pedido (começa com D015-).</li>
          <li>
            Canal: {wa ? <a className="link" href={wa} target="_blank" rel="noopener">WhatsApp</a> : <P c="WhatsApp: dado ainda não disponível" />}
            {" · "}
            {loja.email ?? <P c="e-mail: dado ainda não disponível" />}
          </li>
          <li>Enviamos as instruções de postagem. Prazo de resposta: <P c="dado ainda não disponível" />.</li>
        </ul>
      </article>
    </div>
  );
}
