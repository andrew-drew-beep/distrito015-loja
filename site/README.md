# Distrito015 — loja

Next.js 16 (App Router) · Mercado Pago Checkout Bricks (Pix + cartão no próprio site) · Supabase (pedidos e lista de espera) · Melhor Envio (frete) · Resend (e-mail) · deploy na Vercel.

Design: `../docs/design.md`. Escopo e fontes: `../docs/pesquisa-funcionalidades.md`. Fases: `../docs/ETAPAS.md`.

## Rodar local

```bash
npm install
cp .env.example .env.local      # tudo vazio = modo demo
npm run dev                     # http://localhost:3000
```

No **modo demo** (padrão) o site funciona de ponta a ponta sem nenhuma conta: frete de teste (R$ 0), pagamento simulado (Pix com botão "Simular Pix recebido", cartão aprovado na hora), pedidos guardados em memória e painel `/admin` aberto. Uma faixa dourada no topo avisa que nada é cobrado.

## O que tem

| Rota | O quê |
|---|---|
| `/` | Hero, benefícios, grade, banner ULTRA, manifesto (Brutto), lista de espera |
| `/loja` | Grade com filtro Distrito015 / Originais |
| `/produto/[slug]` | Galeria + vídeo, cor, tamanho em botões, tabela de medidas (voltar fecha), frete por CEP, bloco "original sob encomenda" |
| `/checkout` | Sem cadastro: dados → CEP (ViaCEP preenche) → frete → aceite → Payment Brick |
| `/pedido/[id]?t=` | QR do Pix + copia-e-cola, atualiza sozinho a cada 5 s, linha do tempo do pedido |
| `/drop` | ULTRA — Piloto: contagem (`NEXT_PUBLIC_DROP_DATA`) + lista de espera |
| `/admin` | Pedidos por status; no pedido: nº da compra na loja oficial, rastreio (obrigatório p/ "postado"), nota interna |
| `/api/webhooks/mercadopago` | Valida `x-signature`, consulta o pagamento na API e atualiza o pedido |

Regras de segurança já no código:

- Preço e frete são recalculados no servidor; o valor enviado ao Mercado Pago vem do pedido salvo, nunca do navegador.
- Pedido só abre com o token do link (`?t=`).
- Webhook sem assinatura válida → 401. Em produção, `MP_WEBHOOK_SECRET` é obrigatório.
- `LOJA_MODO=producao`: esconde peça de revenda sem `refOficial`, bloqueia checkout de produto com `precoTeste: true`, desliga pagamento/frete simulados e exige `ADMIN_SENHA` no painel.

## Catálogo

Fica em `lib/catalogo.ts` (MVP; mover para o Supabase é v2). Por produto, preencher:

| Campo | Hoje | Trocar por |
|---|---|---|
| `precoCentavos` / `precoTeste` | 100 / `true` | preço real / `false` |
| `tamanhos`, `gradeProvisoria` | P M G GG / `true` | grade confirmada / `false` |
| `medidas` | `null` | `{ P: { largura, comprimento, manga }, ... }` em cm |
| `composicao` | `null` | ex.: "100% algodão, 240 g/m²" |
| `embalagem` | `null` | `{ pesoKg, larguraCm, alturaCm, comprimentoCm }` — sem isso o Melhor Envio não cota |
| `prazoDiasUteis` | `null` | dias até a postagem |
| `refOficial` (revenda) | `null` | modelo/código na loja oficial — **sem isso a peça não aparece em produção** |
| `imagens` (revenda) | fotos do catálogo | fotos da peça oficial que o cliente vai receber |

Imagens em `public/produtos/<slug>/` (frente/costas com borda transparente para fundir no card).

## Colocar no ar

1. **Supabase**: criar projeto → SQL Editor → rodar `supabase/schema.sql` → copiar URL e service role key.
2. **Mercado Pago** (conta no CPF/CNPJ da Distrito015): Suas integrações → criar aplicação "Checkout Bricks" → credenciais de **teste** primeiro. Webhooks → URL `https://SEU-DOMINIO/api/webhooks/mercadopago`, evento *Pagamentos* → copiar a assinatura secreta.
3. **Melhor Envio**: Área Dev → token (sandbox primeiro, `MELHOR_ENVIO_SANDBOX=1`) + `CEP_ORIGEM`.
4. **Resend**: domínio verificado → `RESEND_API_KEY`, `EMAIL_REMETENTE`, `EMAIL_LOJISTA`.
5. **Vercel**: importar o repositório, cadastrar todas as variáveis do `.env.example`, deploy.
6. Teste em sandbox: compra com Pix e com cartão de teste; conferir que o webhook muda o status para "Pagamento aprovado" e o e-mail chega.
7. Trocar para credenciais de produção, `MELHOR_ENVIO_SANDBOX=` vazio, `LOJA_MODO=producao`, novo deploy. Fazer 1 compra real de valor baixo e estornar.

## Verificado neste build (modo demo)

- `next build` sem erros de tipo.
- Fluxo completo automatizado (Playwright): sem tamanho → aviso; tabela de medidas abre e o "voltar" fecha sem sair do produto; sacola → checkout → aceite obrigatório → pedido → Pix simulado → aprovado → painel → "postado" exige rastreio → cliente vê o rastreio → sacola limpa.
- Webhook: assinatura HMAC válida → 200; inválida ou ausente → 401.
- `LOJA_MODO=producao` sem chaves: loja mostra só a Gangster; frete e simulação de pagamento recusados; `/admin` redireciona para login.

Não testado aqui (precisa das contas do cliente): Payment Brick real, consulta à API do Mercado Pago, Melhor Envio, ViaCEP, Supabase, Resend.

## Fora do MVP (v2)

Desconto no Pix (exige escolher o método antes do Brick), cupom, "avise-me" por tamanho esgotado, recuperação de Pix expirado/carrinho abandonado, catálogo no Supabase com edição pelo painel, etiqueta automática no Melhor Envio, avaliações.
