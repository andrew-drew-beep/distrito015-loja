# Distrito015 — Inventário e etapas do projeto

Projeto: transformar o catálogo de WhatsApp da Distrito015 (streetwear, Sorocaba-SP) em loja online com pagamento no próprio site.
Base: 34 arquivos recebidos em 13/12/2026 (2 zips de WhatsApp). Organizados em `assets/`.

---

## 1. O que já existe

### 1.1 Ativos de marca

| Arquivo | O que é | Uso no site |
|---|---|---|
| `marca/logo-distrito015-cena.jpg` | Wordmark DISTRITO015 metálico + coroa + globo, em cena escura (1254×1254) | Referência. **Não serve como arquivo de logo** (é cena, não tem fundo transparente) |
| `marca/brutto-mascote.jpg` | "Brutto, o gnomo da Distrito015" + texto de manifesto | Seção Sobre / 404 / estado vazio do carrinho |
| `marca/teaser-ultra-piloto.jpg` | Teaser "ULTRA — Piloto. Nosso primeiro drop está chegando" | Página de drop / lista de espera |
| `mockups-site/home-v1.jpg`, `home-v2.jpg` | 2 propostas de home geradas por IA (header, hero, categorias, grade de produtos, banners, newsletter) | Direção visual de layout. Produtos e preços dessas imagens são fictícios |

### 1.2 Catálogo (7 camisetas)

Todas as fichas seguem o mesmo template: camiseta oversized, logo frontal pequeno centralizado, detalhe bordado na manga, arte grande nas costas, etiqueta interna personalizada, patch na barra.

| # | Peça | Frente | Costas | Cores declaradas | Marca de terceiros? |
|---|---|---|---|---|---|
| 1 | **Gangster** | "GANGSTER" | Arte (máscara, corrente, "Los Angeles"), patch "West Universe", etiqueta ULTRA | Preto, Branco, Bege | **Não — peça própria** |
| 2 | Nike | Swoosh | "NIKE" | Off white, Bege, Preto | Sim — Nike (inclui etiqueta e patch Nike) |
| 3 | Nike × Supreme | Swoosh | "Supreme" | Off white, Bege, Preto | Sim — Nike, Supreme |
| 4 | Adidas | Trefoil | "adidas" | Off white, Bege, Preto | Sim — Adidas |
| 5 | Lakers | Logo Lakers | "LAKERS" | Off white, Bege, Preto | Sim — NBA / Lakers |
| 6 | Lakers Kobe 24 | Logo Lakers | Ilustração do Kobe Bryant | Off white, Bege, Preto | Sim — NBA / Lakers + imagem de pessoa real |
| 7 | Chicago Bulls | Logo Bulls | "CHICAGO" + touro + logo NBA | Off white, Bege, Preto | Sim — NBA / Bulls |

Cada peça tem até 4 imagens: ficha técnica (`fichas/`), flat-lay com 4 cores (`flatlays/`), close da estampa (`closeups/`) e vídeo vertical 480×848 de 8–18 s com a camiseta flutuando (`videos/`). `videos/lakers-kobe.mp4` e `lakers-kobe-2.mp4` têm o mesmo conteúdo.

### 1.3 Frases de marca já em uso

"Mais que roupas, é um movimento" · "Da rua, pra rua" · "Streetwear é atitude" · "Respeito é tudo" · "Rua · Estilo · Atitude · Distrito015" · "Sonhos, disciplina, resultados" · "Prepara o esquema" · "Não é só sobre roupas. É sobre atitude, identidade e pertencimento. É a rua que nos veste, é a gente que faz acontecer."

---

## 2. Decisão D1 — peças de outras marcas (13/12/2026)

**Modelo definido pelo cliente:** revenda sob demanda. O comprador escolhe a peça no site, paga, e a Distrito015 compra a peça **original** em loja oficial e envia. Revender produto original comprado em canal oficial é legal; o que a lei (Lei 9.279/96, art. 190) e os gateways proíbem é produto com marca reproduzida sem autorização.

Regras que o site aplica para o modelo ficar defensável:

| Regra | Por quê | Onde está no código |
|---|---|---|
| Peça de revenda só aparece em produção com a **referência oficial** (modelo/código na loja oficial) | O que o cliente vê tem que existir na loja oficial | `refOficial` em `lib/catalogo.ts`; filtro em `produtosVisiveis()` |
| Selo **ORIGINAL** + "sob encomenda" + prazo na página | Oferta clara (CDC art. 31) | Card e página de produto |
| Foto da peça oficial que o cliente vai receber | As imagens atuais são renders do catálogo; se a peça entregue for diferente, a oferta não bate (CDC art. 30) | Pendência por produto |
| Guardar nº do pedido / NF da loja oficial em cada venda | Prova de origem em disputa no gateway | Campo "Compra na loja oficial" no `/admin` |
| Aviso no rodapé: marcas pertencem aos titulares, sem afiliação | Não sugerir parceria oficial | Rodapé |
| Peça indisponível na loja oficial → reembolso de 100% | Pagamento recebido por algo que não será entregue | Página "Como funciona a encomenda" |

**Ponto de atenção — Chicago Bulls:** a ficha do catálogo mostra **etiqueta interna e patch DISTRITO015** nessa peça. Peça oficial NBA não sai com etiqueta da Distrito015. Se o que vai ser entregue é uma peça com etiqueta própria e marca NBA, ela não é revenda de original. Confirmar qual peça oficial corresponde antes de ativar.

As fichas das outras peças de revenda dizem "etiqueta interna personalizada" e "patch personalizado". Em peça original não há personalização: esses textos não foram usados no site.

(Não sou advogado; isto é leitura dos textos públicos para orientar a decisão.)

---

## 3. Dados que faltam (pedir ao cliente)

Campos marcados "dado ainda não disponível" até o cliente responder.

| Dado | Por que é obrigatório | Status |
|---|---|---|
| Preço por peça | Checkout | dado ainda não disponível |
| Grade de tamanhos (P/M/G/GG/XG?) + medidas da peça em cm (largura, comprimento, manga) | Tabela de medidas na página de produto | dado ainda não disponível (só aparece "M" na etiqueta) |
| Tecido, composição, gramatura, tipo de estampa | Descrição de produto (Decreto 7.962, art. 2º, III — características essenciais) | dado ainda não disponível |
| Estoque por SKU (peça × cor × tamanho) | Evitar vender o que não existe | dado ainda não disponível |
| Peso e dimensões da embalagem | Cálculo de frete | dado ainda não disponível |
| Prazo de postagem (pronta entrega ou produção sob demanda?) | Prazo exibido no checkout | dado ainda não disponível |
| Razão social / nome, CNPJ ou CPF, endereço, e-mail, telefone | Rodapé obrigatório (Decreto 7.962, art. 2º) e conta no gateway | dado ainda não disponível |
| Política de troca e devolução | Direito de arrependimento de 7 dias (CDC art. 49) + regra de troca por tamanho | dado ainda não disponível |
| Logo em vetor (SVG/AI) ou PNG transparente, coroa isolada | Header, favicon, e-mails | provisório: recortado da cena (`site/public/marca/`) — pedir o arquivo original |
| Referência oficial de cada peça de revenda + fotos da peça oficial | Ver D1 | dado ainda não disponível |
| Prazo de troca por tamanho e quem paga o frete da troca | Página de trocas | dado ainda não disponível |
| Fotos das peças vestidas em pessoa real | Ver pesquisa: provar caimento | dado ainda não disponível |
| Cor 4 dos flat-lays (peça escura esverdeada) | As fichas listam 3 cores; os flat-lays mostram 4 | confirmar |
| Hierarquia DISTRITO015 × ULTRA | Fichas alternam "ULTRA streetwear since 2015" e "DISTRITO015 streetwear since 2015" | confirmar (proposta em design.md §2) |

### Inconsistências no material atual

1. Rodapé "CHICAGO BULLS COLLECTION" aparece em todas as fichas, inclusive Gangster, Nike e Adidas.
2. "Since 2015" + "Primeiro drop 2025" + teaser "nosso primeiro drop está chegando": a narrativa de origem precisa de uma versão só.
3. Ficha do Gangster diz "Branco"; as outras dizem "Off white".
4. Coluna de ícones diz "São Paulo" e "Sorocaba - SP" ao mesmo tempo.
5. Os mockups de site mostram moletom, calça e boné que não existem no catálogo.

---

## 4. Etapas

Cada etapa tem entregável e portão (critério verificável para avançar).

| Fase | Entregável | Portão para avançar | Status |
|---|---|---|---|
| **0. Inventário** | Este documento + `assets/` organizado | Cliente responde a lista da §3 | ✅ inventário feito · D1 decidido · aguardando dados da §3 |
| **1. Kit de marca** | `docs/design.md` (tokens, tipografia, componentes, voz) | Cliente aprova paleta, tipografia e tom | ✅ v1 entregue · aguardando aprovação |
| **2. Pesquisa** | `docs/pesquisa-funcionalidades.md` (escopo MVP / v2 / v3 com fontes) | Escopo do MVP fechado | ✅ entregue · aguardando fechar escopo |
| **3. Decisões técnicas** | Stack, gateway, frete, domínio definidos | Contas criadas em nome do cliente: gateway, Melhor Envio, domínio | ✅ decidido: Next.js na Vercel + Supabase + Mercado Pago Bricks + Melhor Envio + Resend · contas: pendentes |
| **4. Conteúdo** | Planilha de catálogo (SKU, preço, tamanhos, estoque, peso) + fotos + textos legais | 100% dos SKUs do MVP com todos os campos preenchidos | não iniciado |
| **5. Construção** | Loja: home, catálogo, produto, carrinho, checkout, confirmação, pedidos | Compra de teste aprovada em sandbox com Pix e cartão; webhook muda o status do pedido | ✅ MVP construído e testado em modo demo (`site/README.md`) · falta o teste em sandbox com as contas |
| **6. QA + conformidade** | Checklist técnico e legal | 100% do checklist (pesquisa §6) e teste em celular Android e iPhone | não iniciado |
| **7. Lançamento (drop)** | Site em produção + lista de espera avisada | 1ª venda real paga e entregue | não iniciado |
| **8. Iteração** | Ajustes guiados pelas métricas da §5 | Revisão a cada 30 dias | não iniciado |

---

## 5. Métricas (o que medir e qual decisão cada uma alimenta)

Nenhum número abaixo é meta derivada de dado. Os limiares são **limiares iniciais de teste**, para revisar com 30 dias de dados reais.

| Métrica | Como coletar | Decisão que ela alimenta |
|---|---|---|
| Conversão sessão → pedido pago | Analytics (sessões) ÷ pedidos com status `pago` | Abaixo do limiar inicial de teste (definir após 2 semanas de baseline): revisar página de produto e checkout antes de comprar tráfego |
| Abandono por etapa do checkout (carrinho → dados → frete → pagamento) | Evento por etapa | A etapa com maior queda é a próxima a ser revisada |
| Pix gerado e não pago | Pedidos `aguardando_pix` que expiram | Se relevante no volume: ativar lembrete automático (e-mail/WhatsApp) antes de expirar |
| Mix Pix × cartão | Status dos pagamentos | Decide se o desconto no Pix se mantém (custo no Mercado Pago: Pix 0,99% vs cartão 3,99%–4,98% conforme o prazo de recebimento) |
| Trocas por tamanho ÷ pedidos | Registro de troca com motivo | Acima de 0 por peça específica: revisar medidas daquela peça na tabela |
| Lista de espera → compra no drop | E-mails da lista que viraram pedido | Dimensiona o lote do próximo drop |
| Pedidos por origem (WhatsApp, Instagram, direto) | UTM nos links | Decide se o atendimento manual via WhatsApp continua sendo o canal principal |
