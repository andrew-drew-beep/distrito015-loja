# Pesquisa — funcionalidades de loja de roupa (Distrito015)

Pesquisa feita em 13/12/2026. Cada funcionalidade tem: evidência, prioridade e a métrica que decide se ela fica.
Números de terceiros são citados com a fonte; nada aqui é estimativa própria.

---

## 1. Contexto que define o escopo

| Fato | Fonte | Consequência para o site |
|---|---|---|
| Pix tem cerca de 46% do volume do e-commerce brasileiro em 2026; cartões, 44%. Projeção: 48% × 42% em 2027 | EBANX/PCMI, via Central do Varejo e Capital Aberto (nov/2026) | Pix é o método nº 1 e precisa estar na primeira posição do checkout |
| Cartão continua relevante por causa do parcelamento sem juros, sobretudo em compras mais caras | TecMundo (fev/2026) | Oferecer parcelamento no cartão e mostrar "ou Nx" no card |
| 52% dos lojistas da Nuvemshop oferecem desconto para Pix | NuvemCommerce 2026, via E-commerce Brasil | Desconto no Pix é prática comum — decidir pelo custo (ver §4) |
| Celular: 72% das vendas D2C da Nuvemshop em fev/2026 (era 79,8% em 2025) | Radar D2C Nuvemshop, fev/2026 | Projetar mobile-first; desktop ainda é ~1 em 5 |
| Moda é a maior categoria em pedidos (43,4%) | Central do Varejo / DGABC 2026 | Concorrência alta: diferenciação vem de marca e experiência, não de preço |
| Abandono médio de carrinho ~70%; custo extra inesperado (frete, taxas) é o motivo nº 1 entre quem não estava "só olhando" | Baymard Institute (2026) | Mostrar frete **antes** do checkout (calculadora no produto/sacola) |
| Mais de 80% dos sites de vestuário não dão informação de tamanho suficiente; usuários hesitam em comprar sem confiança no tamanho | Baymard — apparel sizing | Tabela de medidas é item de MVP, não de v2 |

---

## 2. Funcionalidades priorizadas

**MVP** = sem isso não lança. **v2** = primeiros 60 dias. **v3** = quando houver volume.

### 2.1 Descoberta

| Funcionalidade | Prioridade | Evidência | Métrica que decide |
|---|---|---|---|
| Home com hero do drop + grade de produtos + atalho por categoria | MVP | Mockups do cliente (`assets/mockups-site/`) | Clique hero → produto |
| Página de coleção com filtro por **tamanho** e cor | v2 (MVP se > 12 produtos) | Baymard: filtrar pelo próprio tamanho antes de navegar ajudou usuários a achar itens que serviam | % de sessões que usam filtro |
| Busca | v3 | Com 1–7 peças, busca é desnecessária | Nº de produtos > 20 |
| Selos NOVO / ÚLTIMAS UNIDADES / ESGOTADO | MVP | Prática de temas de drop (Shopify "Drop" theme, templates Framer de streetwear) | — |

### 2.2 Página de produto

| Funcionalidade | Prioridade | Evidência | Métrica que decide |
|---|---|---|---|
| Galeria: frente, costas, vestida, close, cores | MVP | Baymard: mostrar em modelo humano real; recorte em fundo branco e manequim não bastam (21% dos sites falham) | Taxa produto → sacola |
| Foto em pessoa real + "modelo veste M · altura" | MVP *[falta foto]* | Baymard: medidas do modelo perto da imagem | Trocas por tamanho |
| Seletor de tamanho em **botões** (não dropdown) | MVP | Baymard: 70% dos sites erram; dropdown esconde opções e estoque | — |
| Link "Tabela de medidas" colado ao seletor, abrindo sem sair da página | MVP | Baymard (itens 7 e 8 das 10 práticas de tamanho) | Trocas por tamanho |
| Tabela com medidas **da peça em cm** + como medir + contato | MVP | Baymard (itens 3, 5, 6, 9) | Trocas por tamanho |
| Preço, parcelamento e preço no Pix visíveis | MVP | §1 | — |
| Calculadora de frete por CEP na página | MVP | Baymard: custo inesperado é o motivo nº 1 de abandono | Abandono na etapa frete |
| Estoque por tamanho ("restam 3") | v2 | Prática de drops (Shopify) | Só exibir se o estoque for real |
| "Avise-me quando voltar" em tamanho esgotado | v2 | Temas de drop (Shopify) | Avisos → compra |
| Avaliações com foto + nota de caimento ("pequeno ↔ grande") | v3 | Baymard: fotos de clientes navegáveis (90% falham) e subnota de caimento (24% falham) | Precisa de volume de pedidos |
| Vídeo curto da peça | v2 | Ativos já existem (`assets/videos/`) | Tempo na página |

### 2.3 Sacola e checkout

| Funcionalidade | Prioridade | Evidência | Métrica que decide |
|---|---|---|---|
| Sacola em drawer, sem trocar de página | MVP | Padrão de temas de moda ("slide-out cart") | — |
| Checkout **sem criar conta** (convidado) | MVP | Baymard: cadastro obrigatório é causa recorrente de abandono | Abandono na etapa dados |
| CEP preenche endereço automaticamente | MVP | Reduz campos | Tempo de checkout |
| Pix com QR + copia-e-cola na própria página, status atualiza sozinho | MVP | §1 | Pix gerado e não pago |
| Cartão com parcelamento | MVP | §1 | Mix Pix × cartão |
| Boleto | v3 | Boleto caiu de 1,4% para 0,9% do vendido na Nuvemshop (jun–ago/2026) | Pedido explícito de cliente |
| Cupom | v2 | Útil para lista de espera e parceiros | Uso por cupom |
| Recuperação de Pix expirado / carrinho abandonado (e-mail + WhatsApp) | v2 | Appmax separa recuperação em Pix expirado, carrinho abandonado e pagamento negado | Pedidos recuperados |
| Confirmação de pedido por e-mail + link de rastreio | MVP | Decreto 7.962, art. 4º (confirmação imediata) | — |

### 2.4 Drop e comunidade

| Funcionalidade | Prioridade | Evidência | Métrica que decide |
|---|---|---|---|
| Página do drop em dois estados: **antes** (contagem + lista de espera) e **ao vivo** (compra liberada) | MVP | Modelo de drop originado no streetwear; contagem + e-mail + estoque visível são os recursos centrais (Shopify; templates Framer "DEADSTOCK", "STRADA") | Lista → compra no drop |
| Lista de espera (e-mail + WhatsApp opcional) | MVP | Waitlist estima demanda antes do lançamento (Barrel) | Dimensiona o lote |
| Acesso antecipado para quem comprou antes | v3 | Shopify: acesso VIP antecipado em drops | Recompra |
| Arquivo de drops esgotados | v3 | Templates de drop (Framer "HUSK") | — |
| Botão WhatsApp (dúvida de tamanho, pós-venda) | MVP | O canal atual do cliente é o WhatsApp | Pedidos por origem |

### 2.5 Operação (lado do lojista)

| Funcionalidade | Prioridade | Observação |
|---|---|---|
| Lista de pedidos com status (aguardando pagamento → pago → postado → entregue) | MVP | Sem isso o cliente não opera |
| Estoque por SKU que baixa no pagamento aprovado | MVP | Impede vender o que não tem |
| Etiqueta de frete | v2 | Melhor Envio gera etiqueta pela API; no MVP pode ser feita no painel deles |
| Notificação de novo pedido (e-mail/WhatsApp para o lojista) | MVP | — |

---

## 3. Base técnica: plataforma pronta × código próprio

| Critério | Nuvemshop (plataforma pronta) | Código próprio (ex.: Vercel + banco + gateway) |
|---|---|---|
| Custo fixo | Plano Essencial R$ 69/mês, Impulso R$ 164, Escala R$ 449 (mensal, out/2026). Plano Começo gratuito | Hospedagem e banco têm faixa gratuita; custo fixo depende do volume *[verificar no momento da contratação]* |
| Taxa da plataforma por venda | 0% com Nuvem Pago; 0,7% a 2% com outros meios | 0% |
| Painel para o lojista (pedidos, estoque, produtos) | Pronto | Precisa ser construído ou usar painel do banco |
| Frete | Integração nativa com Melhor Envio | API pública gratuita do Melhor Envio |
| Fidelidade ao design (`design.md`, mockups) | Limitada ao sistema de temas | Total |
| Quem mantém | Plataforma | Quem desenvolveu (Lyvra) |

---

## 4. Gateway

Tarifas do **Mercado Pago** (página oficial, consultada 13/12/2026): Pix 0,99%; cartão de crédito 4,98% para receber na hora, 4,48% em 14 dias, 3,99% em 30 dias; boleto R$ 3,99. Sem mensalidade. Parcelamento sem acréscimo para o comprador tem taxa adicional que cresce com o número de parcelas (ex.: 2x 4,59%, 12x 17,28% na tabela do Link de Pagamento).

Formas de integrar (Mercado Pago):

- **Checkout Pro**: o cliente é levado ao ambiente do Mercado Pago para pagar. Menos código.
- **Checkout Bricks (Payment Brick)**: formulário de pagamento dentro do site, com cartão, Pix, boleto e saldo Mercado Pago. Há SDK React, com ressalva de renderizar no cliente.

Leitura de custo para a decisão do desconto no Pix: o lojista paga 0,99% no Pix contra 3,99%–4,98% no cartão à vista. Um desconto no Pix menor que essa diferença ainda reduz o custo por pedido em relação ao cartão. *[percentual do desconto: decisão do cliente]*

Stripe também aceita Pix no Brasil; tarifas brasileiras não foram confirmadas em fonte oficial nesta pesquisa — *[dado ainda não disponível]*.

Todos os gateways exigem conta no nome (CPF/CNPJ) de quem vende e proíbem venda de produto que viole marca registrada — ver ETAPAS.md, D1 (revenda de originais).

---

## 5. Frete

- **Melhor Envio**: API pública e gratuita (paga-se só o frete contratado), feita para sites com desenvolvimento próprio; permite cotação, compra de etiqueta e rastreio. Tem ambiente sandbox.
- No MVP: cotação por CEP no produto e no checkout com 2–3 opções (mais barata / mais rápida). Etiqueta gerada manualmente no painel do Melhor Envio.
- Necessário do cliente: CEP de origem, peso e dimensões da camiseta embalada *[dado ainda não disponível]*.

---

## 6. Checklist legal (antes de lançar)

| Item | Base | Onde no site |
|---|---|---|
| Nome empresarial, CNPJ/CPF, endereço físico e eletrônico, contato | Decreto 7.962/2013, art. 2º | Rodapé de todas as páginas |
| Características essenciais do produto (composição, medidas) | Decreto 7.962, art. 2º, III | Página de produto |
| Preço total com frete e despesas discriminados | Decreto 7.962, art. 2º | Checkout, antes de pagar |
| Resumo do pedido antes de confirmar | Decreto 7.962, art. 4º, I | Última etapa do checkout |
| Confirmação imediata do pedido | Decreto 7.962, art. 4º | E-mail + tela de confirmação |
| Direito de arrependimento em 7 dias, com meio claro de exercer | CDC art. 49 + Decreto 7.962, art. 5º | Página "Trocas e devoluções" + link no rodapé e no e-mail |
| Política de privacidade e base legal para dados (e-mail, endereço, CPF) | LGPD (Lei 13.709/2018) | Página própria + aceite no checkout |
| Peça de outra marca só se for original comprada em canal oficial, com referência e comprovante | Lei 9.279/96, art. 190 | Catálogo + painel (ETAPAS.md, D1) |

---

## 7. Escopo do MVP (proposta para fechar)

1. Home: hero do drop, grade de produtos, faixa de benefícios, manifesto, newsletter/lista.
2. Página de produto completa (§2.2 MVP).
3. Sacola em drawer.
4. Checkout convidado em 1 página: contato → endereço (CEP) → frete → pagamento (Pix primeiro, cartão).
5. Tela de confirmação + e-mail.
6. Página do drop (antes/ao vivo) com lista de espera.
7. Páginas: Sobre, Trocas e devoluções, Privacidade, Contato (WhatsApp).
8. Painel de pedidos e estoque para o lojista.

Fora do MVP: busca, avaliações, boleto, contas de cliente, programa de fidelidade.
