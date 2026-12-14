import type { Metadata } from "next";
import { loja } from "@/lib/config";

export const metadata: Metadata = { title: "Política de privacidade" };
const P = ({ c }: { c: string }) => <span className="preencher">{c}</span>;

export default function Privacidade() {
  return (
    <div className="container">
      <article className="texto">
        <h1 className="display">Privacidade</h1>
        <p>Como a Distrito015 trata seus dados, conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018).</p>
        <h2>Controlador</h2>
        <p>{loja.razaoSocial ?? <P c="Razão social: dado ainda não disponível" />} · {loja.documento ?? <P c="CNPJ/CPF: dado ainda não disponível" />} · contato: {loja.email ?? <P c="e-mail: dado ainda não disponível" />}</p>
        <h2>O que coletamos e por quê</h2>
        <ul>
          <li><strong>Nome, CPF, e-mail, telefone e endereço</strong>: para processar o pagamento, emitir documentos, entregar o pedido e falar com você sobre ele (execução de contrato).</li>
          <li><strong>E-mail e WhatsApp da lista de espera</strong>: para avisar de drops, com o seu consentimento. Você pode sair quando quiser.</li>
          <li><strong>Origem da visita</strong> (parâmetros utm e site de referência): para saber quais canais trazem pedidos.</li>
        </ul>
        <h2>Com quem compartilhamos</h2>
        <ul>
          <li>Mercado Pago — processamento do pagamento. Não recebemos nem guardamos dados de cartão.</li>
          <li>Transportadora e Melhor Envio — entrega.</li>
          <li>Provedores de hospedagem, banco de dados e e-mail — operação do site.</li>
        </ul>
        <h2>Por quanto tempo</h2>
        <p>Dados de pedidos: pelo prazo exigido pela legislação fiscal e de consumo. Lista de espera: até você pedir para sair.</p>
        <h2>Seus direitos</h2>
        <p>Você pode pedir acesso, correção, portabilidade ou exclusão dos seus dados (LGPD, art. 18) pelo contato acima.</p>
      </article>
    </div>
  );
}
