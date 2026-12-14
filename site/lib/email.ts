import "server-only";
import { integracoes, loja } from "./config";
import { brl } from "./formato";
import { ROTULO_STATUS, type Pedido } from "./tipos";

async function enviar(para: string, assunto: string, html: string) {
  if (!integracoes.resendKey || !integracoes.emailRemetente) {
    console.info(`[email:desligado] para=${para} assunto="${assunto}"`);
    return;
  }
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${integracoes.resendKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: integracoes.emailRemetente, to: [para], subject: assunto, html }),
  });
  if (!r.ok) console.error(`[email] falhou ${r.status}: ${await r.text()}`);
}

const casca = (titulo: string, corpo: string) => `
<div style="background:#050507;color:#F2F3F5;font-family:Arial,Helvetica,sans-serif;padding:32px">
  <div style="max-width:560px;margin:0 auto">
    <p style="letter-spacing:.3em;font-size:12px;color:#A3A8B3;margin:0 0 24px">DISTRITO015 · ${loja.cidade.toUpperCase()}</p>
    <h1 style="font-size:24px;margin:0 0 16px;text-transform:uppercase">${titulo}</h1>
    ${corpo}
    <hr style="border:0;border-top:1px solid #23252E;margin:32px 0 16px">
    <p style="font-size:12px;color:#7B8090;line-height:1.6">
      ${[loja.razaoSocial, loja.documento, loja.endereco].filter(Boolean).join(" · ")}<br>
      Você pode desistir da compra em até 7 dias após o recebimento: <a style="color:#4D86FF" href="${loja.siteUrl}/trocas-e-devolucoes">como fazer</a>.
    </p>
  </div>
</div>`;

const tabelaItens = (p: Pedido) => `
<table style="width:100%;border-collapse:collapse;font-size:14px">
${p.itens
  .map(
    (i) => `<tr><td style="padding:8px 0;border-bottom:1px solid #23252E">${i.qtd}× ${i.nome}<br><span style="color:#A3A8B3">${i.cor} · ${i.tamanho}</span></td>
<td style="padding:8px 0;border-bottom:1px solid #23252E;text-align:right">${brl(i.precoUnitCentavos * i.qtd)}</td></tr>`
  )
  .join("")}
<tr><td style="padding:8px 0">Frete (${p.frete.nome})</td><td style="text-align:right">${brl(p.freteCentavos)}</td></tr>
${p.descontoCentavos ? `<tr><td style="padding:8px 0">Desconto no Pix</td><td style="text-align:right">−${brl(p.descontoCentavos)}</td></tr>` : ""}
<tr><td style="padding:8px 0;font-weight:bold">Total</td><td style="text-align:right;font-weight:bold">${brl(p.totalCentavos)}</td></tr>
</table>`;

const link = (p: Pedido) => `${loja.siteUrl}/pedido/${p.id}?t=${p.tokenAcesso}`;

export async function emailPedidoRecebido(p: Pedido) {
  await enviar(
    p.cliente.email,
    `Pedido ${p.id} recebido`,
    casca(
      `Pedido ${p.id} recebido`,
      `<p>Recebemos o seu pedido. Assim que o pagamento for confirmado, avisamos por aqui.</p>
       ${tabelaItens(p)}
       <p><a style="color:#4D86FF" href="${link(p)}">Acompanhar pedido</a></p>`
    )
  );
}

export async function emailPagamentoAprovado(p: Pedido) {
  const temRevenda = p.itens.some((i) => i.tipo === "revenda");
  await enviar(
    p.cliente.email,
    `Pedido ${p.id} confirmado`,
    casca(
      `Garantiu a sua.`,
      `<p>Pagamento do pedido <strong>${p.id}</strong> aprovado.</p>
       ${temRevenda ? "<p>Peças originais são compradas na loja oficial agora; você recebe o código de rastreio quando postarmos.</p>" : "<p>Você recebe o código de rastreio quando postarmos.</p>"}
       ${tabelaItens(p)}
       <p><a style="color:#4D86FF" href="${link(p)}">Acompanhar pedido</a></p>`
    )
  );
  if (integracoes.emailLojista) {
    await enviar(
      integracoes.emailLojista,
      `NOVO PEDIDO PAGO ${p.id} — ${brl(p.totalCentavos)}`,
      casca(
        `Novo pedido pago`,
        `<p>${p.cliente.nome} · ${p.cliente.telefone} · ${p.cliente.email}</p>
         <p>${p.endereco.rua}, ${p.endereco.numero} ${p.endereco.complemento} — ${p.endereco.bairro}, ${p.endereco.cidade}/${p.endereco.uf} · ${p.endereco.cep}</p>
         ${tabelaItens(p)}
         <p><a style="color:#4D86FF" href="${loja.siteUrl}/admin/pedidos/${p.id}">Abrir no painel</a></p>`
      )
    );
  }
}

export async function emailStatus(p: Pedido) {
  const extra = p.status === "postado" && p.rastreio ? `<p>Código de rastreio: <strong>${p.rastreio}</strong></p>` : "";
  await enviar(
    p.cliente.email,
    `Pedido ${p.id}: ${ROTULO_STATUS[p.status]}`,
    casca(ROTULO_STATUS[p.status], `${extra}<p><a style="color:#4D86FF" href="${link(p)}">Acompanhar pedido</a></p>`)
  );
}

export async function emailLembretePix(p: Pedido, minutos: number) {
  const pix = p.pagamento.pix;
  await enviar(
    p.cliente.email,
    `Seu Pix vence em ${minutos} min — pedido ${p.id}`,
    casca(
      `Falta só o Pix.`,
      `<p>O Pix do pedido <strong>${p.id}</strong> vence em ${minutos} minutos. Depois disso, a reserva cai.</p>
       ${tabelaItens(p)}
       ${pix?.qrCode ? `<p style="font-size:12px;color:#A3A8B3">Pix copia e cola:</p><p style="font-family:monospace;font-size:12px;word-break:break-all;background:#101118;border:1px solid #23252E;padding:12px">${pix.qrCode}</p>` : ""}
       <p><a style="display:inline-block;background:#0542F4;color:#fff;padding:14px 22px;text-decoration:none;font-weight:bold;letter-spacing:.1em" href="${link(p)}">PAGAR COM PIX</a></p>`
    )
  );
}
