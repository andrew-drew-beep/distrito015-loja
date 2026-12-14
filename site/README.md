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
| `/` | Hero Gangster, ULTRA e Originais, benefícios, grade, manifesto e lista de espera. A contagem aparece na hero a partir de 14 dias antes da estreia. Ao zerar, o cartão mostra “Drop no ar” na mesma página. |
| `/loja` | Grade com filtro ULTRA / Originais e botão de tamanho da grade (2 ou 4 por linha; 1 ou 2 no celular), lembrado no navegador |
| `/produto/[slug]` | Galeria por cor (trocar a cor troca as fotos), lupa no hover e tela cheia (toque/clique; voltar fecha), vídeo, preço no Pix, tamanho esgotado com "avise-me", tabela de medidas com instruções, frete por CEP, bloco "A estampa" (linha ULTRA) |
| `/checkout` | Sem cadastro: dados → CEP → frete (grátis acima do mínimo) → aceite → escolhe Pix ou cartão → Payment Brick só com o método escolhido |
| `/pedido/[id]?t=` | QR do Pix + copia-e-cola, tempo restante com barra, aviso de Pix perto de vencer, "gerar novo Pix" quando vence, linha do tempo |
| `/drop` | Prévia da campanha e lista de espera. Durante o lançamento, mostra a arte animada e as peças do drop. |
| `/arquivo` | Drops encerrados com carimbo ESGOTADO (`DROP_FIM` / `DROP_ESGOTADO`) |
| `/admin` | Pedidos por status; demanda do avise-me por peça/cor/tamanho; no pedido: lembrete de Pix no WhatsApp, nº da compra na loja oficial, rastreio, nota interna |
| `/api/cron/lembrete-pix` | E-mail "seu Pix vence em X min" (uma vez por pedido). Protegida por `CRON_SECRET` |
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
| `precoCentavos` / `precoTeste` | valores do catálogo / `false` | atualizar quando a marca mudar um preço |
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
5. **Vercel**: importar o repositório, cadastrar todas as variáveis do `.env.example`, deploy. Mudou variável? Faça novo deploy (as páginas de produto são geradas no build).
5b. **Lembrete de Pix**: gerar um `CRON_SECRET`, ligar pg_cron e pg_net no Supabase e rodar o bloco comentado no fim de `supabase/schema.sql` com a URL do site.
6. Teste em sandbox: compra com Pix e com cartão de teste; conferir que o webhook muda o status para "Pagamento aprovado" e o e-mail chega.
7. Trocar para credenciais de produção, `MELHOR_ENVIO_SANDBOX=` vazio, `LOJA_MODO=producao`, novo deploy. Fazer 1 compra real de valor baixo e estornar.

## Motion

Tudo respeita `prefers-reduced-motion` (nada anima, o conteúdo aparece pronto).

No modo demo do Vercel Preview ou do servidor de desenvolvimento, use os controles abaixo da hero para simular `/?previa=normal`, `/?previa=contagem`, `/?previa=drop` e `/?previa=virada`. A virada leva 15 segundos e troca somente o cartão da home. Clique em “Entrar no Drop ULTRA” para testar a transição para a página do lançamento.

- **Revelar na rolagem**: títulos sobem linha a linha, cards e fotos entram com leve zoom. Só CSS (`animation-timeline: view()`); navegador sem suporte mostra tudo direto. Contêiner de imagem animada usa `overflow: clip` (com `hidden` o `view()` trava).
- **Texto que se decodifica**: `components/Decodifica.tsx`. Portas da home (ao entrar na tela e no hover), título e contador do drop, carimbo ESGOTADO, faixa "no ar".
- **Peça voa para a sacola**: a foto voa até o ícone, o número pula e aparece um aviso curto com "Ver sacola / Finalizar". A sacola não abre por cima da página.
- **Densidade da grade**: troca com View Transitions quando o navegador tem.

## Verificado neste build (modo demo)

- Personalização v2: 69 checagens automáticas (Playwright) cobrindo os 15 itens escolhidos no painel, fluxo Pix com desconto, cartão com valor cheio, Pix de 1 min vencendo → lembrete pelo cron (uma vez só) → "gerar novo Pix", movimento reduzido e celular sem rolagem lateral.

- `next build` sem erros de tipo.
- Fluxo completo automatizado (Playwright): sem tamanho → aviso; tabela de medidas abre e o "voltar" fecha sem sair do produto; sacola → checkout → aceite obrigatório → pedido → Pix simulado → aprovado → painel → "postado" exige rastreio → cliente vê o rastreio → sacola limpa.
- Webhook: assinatura HMAC válida → 200; inválida ou ausente → 401.
- `LOJA_MODO=producao` sem chaves: loja mostra só a Gangster; frete e simulação de pagamento recusados; `/admin` redireciona para login.

Não testado aqui (precisa das contas do cliente): Payment Brick real, consulta à API do Mercado Pago, Melhor Envio, ViaCEP, Supabase, Resend.

## Pendências de conteúdo da personalização v2

| Dado | Onde entra | Enquanto não vem |
|---|---|---|
| % de desconto no Pix | `DESCONTO_PIX_PCT` | demo usa 5% marcado "DESCONTO DE TESTE"; produção sem desconto |
| Valor mínimo do frete grátis | `FRETE_GRATIS_MIN` | demo usa R$ 3,00 marcado "VALOR DE TESTE"; produção sem barra |
| Quem desenhou a Gangster e o que a arte significa | `historia.autor` / `historia.significado` em `lib/catalogo.ts` | demo mostra "dado ainda não disponível"; produção esconde as linhas |
| Foto em alta de cada cor | `public/produtos/<slug>/cor-<cor>.webp` | recorte do catálogo (baixa), com aviso no demo |
| Data de fim do drop | `DROP_FIM` | arquivo vazio, com prévia no demo |
| Tamanhos esgotados reais | `tamanhosEsgotados` | GG da Gangster esgotado só no demo, para testar o avise-me |

## Fora desta versão

Cupom, carrinho abandonado, aviso automático no WhatsApp (precisa da API oficial do WhatsApp; hoje o painel abre a mensagem pronta), disparo do "avise-me" quando o tamanho volta, catálogo no Supabase com edição pelo painel, etiqueta automática no Melhor Envio, avaliações.
