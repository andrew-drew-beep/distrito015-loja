# design.md — Distrito015

Kit de marca para o site e para qualquer peça digital da Distrito015.
Derivado dos ativos recebidos em 13/12/2026 (`assets/`). Cores medidas por amostragem de pixel nos arquivos originais. Contrastes calculados pela fórmula WCAG 2.x.

Status: **v1 — aguardando aprovação do cliente.** Itens marcados *[confirmar]* dependem dele.

---

## 1. Essência

**O que a marca é:** streetwear de Sorocaba (DDD 015) com estética noturna: preto, luz azul elétrica, prata metálica, coroa.
**Promessa:** "Mais que roupas, é um movimento."
**Território:** rua, respeito, pertencimento, disciplina. Origem local declarada (Sorocaba-SP) como prova de autenticidade.

Teste para qualquer peça nova: *parece uma loja de rua iluminada por neon azul à noite?* Se parece loja de shopping, catálogo de atacado ou template genérico, está errado.

---

## 2. Arquitetura de marca *[confirmar]*

O material atual alterna "ULTRA streetwear since 2015" e "DISTRITO015 streetwear since 2015". Proposta:

| Nível | Nome | Papel | Onde aparece |
|---|---|---|---|
| Marca-mãe | **DISTRITO015** | Loja, domínio, assinatura de tudo | Header, rodapé, e-mails, etiqueta da embalagem |
| Linha / drop | **ULTRA** | Nome do primeiro drop ("ULTRA — Piloto") e da etiqueta interna | Página do drop, nome de coleção, etiqueta |
| Mascote | **Brutto, o gnomo** | Voz de bastidor; aparece em estados vazios, 404, confirmação de pedido | Nunca no header nem no checkout |
| Selo | **West Universe** | Patch de barra | Detalhe de produto |

Regra: "since 2015" só aparece se a data for verdadeira para a marca-mãe. Se a marca nasceu em 2025, trocar por "SOROCABA — SP" *[confirmar]*.

---

## 3. Logo

- **Arquivo necessário:** wordmark em SVG (ou PNG 2× com fundo transparente), coroa isolada em SVG, versão monocromática branca. *[pedir ao cliente — o que existe hoje é só a cena `marca/logo-distrito015-cena.jpg`]*
- **Uso:** sempre sobre fundo escuro (`--preto-asfalto` ou foto escura). O wordmark metálico não funciona sobre claro.
- **Versões no site:**
  - Header: wordmark horizontal, altura 28 px desktop / 22 px mobile.
  - Favicon / avatar: só a coroa, branca sobre `--preto-asfalto`.
  - Rodapé e e-mail: wordmark monocromático branco.
- **Área de proteção:** altura da coroa em todos os lados.
- **Nunca:** recolorir o "015" fora do azul da marca, aplicar sombra externa, esticar, colocar sobre foto com textura forte atrás das letras.

---

## 4. Cor

### 4.1 Tokens

| Token | Hex | Origem | Papel |
|---|---|---|---|
| `--preto-asfalto` | `#050507` | Fundo médio das fichas e mockups (`#010104`–`#0C0D15`) | Fundo de página |
| `--grafite` | `#0B0C11` | Fundo das fichas | Superfície 1 (seções alternadas) |
| `--grafite-2` | `#101118` | Fundo de cards dos mockups | Superfície 2 (cards, drawer, inputs) |
| `--linha` | `#23252E` | Divisórias dos mockups | Bordas e divisores (1 px) |
| `--texto` | `#F2F3F5` | Prata clara do wordmark | Texto principal |
| `--texto-2` | `#A3A8B3` | — | Texto secundário |
| `--texto-3` | `#7B8090` | — | Legendas, placeholders |
| `--azul-015` | `#0542F4` | "015" do logo (medido `#0542F4`) | **Ação**: botão primário, preenchimentos, barra de progresso |
| `--azul-neon` | `#4D86FF` | Brilho das luzes azuis (`#61ABFC` no mockup) suavizado p/ texto | Links, foco, texto azul pequeno, ícone ativo |
| `--azul-noite` | `#0A1A75` | Sombra azul das cenas (`#091E84`–`#0A1A75`) | Glow, gradientes de fundo |
| `--ouro-coroa` | `#D9B066` | Brilho dourado da coroa e das estrelas (`#D9B066`) | Acento raro: coroa, selo "drop", estrela. **Nunca** botão ou link |
| `--erro` | `#E5484D` | — | Erro de formulário, esgotado |
| `--sucesso` | `#3DD68C` | — | Pagamento aprovado, cupom aplicado |

### 4.2 Contraste (WCAG)

| Combinação | Razão | Uso permitido |
|---|---|---|
| `--texto` sobre `--preto-asfalto` | 18,3 : 1 | Qualquer texto |
| `--texto-2` sobre `--preto-asfalto` | 8,5 : 1 | Qualquer texto |
| `--texto-3` sobre `--preto-asfalto` | 5,2 : 1 | Texto ≥ 12 px |
| `--azul-neon` sobre `--preto-asfalto` | 6,0 : 1 | Texto e links de qualquer tamanho |
| `--azul-015` sobre `--preto-asfalto` | 3,0 : 1 | **Só** preenchimento, ícone grande ou texto ≥ 24 px bold. Nunca texto corrido |
| Branco sobre `--azul-015` | 6,8 : 1 | Texto de botão primário |
| `--ouro-coroa` sobre `--preto-asfalto` | 10,0 : 1 | Selos e microtexto de destaque |

### 4.3 Proporção

Em qualquer tela: ~85% preto/grafite · ~10% prata/texto · ≤5% azul · ouro em no máximo 1 elemento por tela.
Cor de produto (vermelho, roxo, amarelo das estampas) vem só das fotos, nunca da interface.

---

## 5. Tipografia

As fichas usam três vozes: sans expandida espaçada ("ULTRA / STREETWEAR / SINCE 2015"), marcador de pincel ("MAIS QUE ROUPAS, É UM MOVIMENTO") e o wordmark metálico. No site:

| Papel | Fonte | Configuração |
|---|---|---|
| Display (títulos, hero, nome de produto em destaque) | **Archivo** (variável, eixo `wdth` 62–125) | `wdth 125`, peso 800–900, caixa-alta, tracking −0,01 em |
| Rótulo (menu, botões, categorias, "NOVO") | **Archivo** | `wdth 112`, peso 600, caixa-alta, tracking 0,16–0,22 em |
| Texto (descrição, políticas, checkout) | **Archivo** | `wdth 100`, peso 400/500 |
| Manifesto (frases de rua) | **Permanent Marker** | Só frases curtas (≤ 6 palavras), rotação −4° a −8°, cor `--texto` ou `--azul-neon`. **Máx. 1 por tela**, nunca no checkout |
| Números (preço, contador do drop) | Archivo | `font-variant-numeric: tabular-nums` |

Ambas gratuitas no Google Fonts. Uma família variável cobre 3 papéis = 1 arquivo de fonte para carregar.

### Escala (mobile → desktop, `clamp`)

| Token | Tamanho | Uso |
|---|---|---|
| `--fs-hero` | 44 → 96 px | Título do hero |
| `--fs-h1` | 32 → 56 px | Título de página |
| `--fs-h2` | 22 → 32 px | Título de seção |
| `--fs-h3` | 16 → 18 px | Nome de produto no card |
| `--fs-body` | 15 → 16 px | Texto |
| `--fs-label` | 11 → 12 px | Rótulos em caixa-alta |
| `--fs-price` | 18 → 22 px | Preço na página de produto |

---

## 6. Espaço, grid, forma

- Base 4 px. Escala: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128.
- Container: 1320 px máx., margem lateral 20 px (mobile) / 40 px (desktop).
- Grade de produtos: 2 colunas (mobile) · 3 (tablet) · 4 (desktop). Gutter 12 px mobile / 20 px desktop.
- **Cantos retos** (raio 0–2 px). A marca é angulosa; raio grande parece app de banco.
- Bordas: 1 px `--linha`. Estado ativo/hover: 1 px `--azul-015` + `box-shadow: 0 0 24px rgba(5,66,244,.35)` (o "neon" das fichas).
- Molduras de produto: o padrão das fichas (caixa com borda azul fina) vira o card de produto em hover.

---

## 7. Imagem

Ordem de prioridade por página de produto (mínimo 4 imagens):

1. **Frente** sobre fundo escuro neutro (frame limpo do vídeo de produto ou foto estúdio).
2. **Costas** (onde está a arte — é o que vende).
3. **Vestida em pessoa real** (frente + costas) com legenda "Modelo veste M · 1,78 m" *[falta — pedir]*.
4. **Close da estampa** (`closeups/`).
5. **Flat-lay das cores** (`flatlays/`).
6. Vídeo vertical curto (`videos/`), sem som, em loop, só após o usuário tocar.

Direção: luz-chave azul vinda de cima/lateral, fundo preto, reflexos molhados no chão. Sem fundo branco, sem manequim de plástico.

Imagens geradas por IA (mockups, cenas) podem ser usadas como **atmosfera** (hero, banners). Foto de produto tem que mostrar a peça real — o cliente recebe exatamente o que viu.

Peças de outras marcas (revenda de originais, ver ETAPAS.md, D1): a marca aparece só no produto e no nome do produto, sempre com o selo ORIGINAL. A interface, os banners e as peças de comunicação da Distrito015 não usam logo de outra marca.

---

## 8. Iconografia

- Traço 1,5 px, cantos retos, 20–24 px, cor `--texto` (ativo: `--azul-neon`).
- Conjunto: busca, conta, sacola, coração, seta, fechar, caminhão (frete), cartão (parcelamento), cadeado (compra segura), caixa (troca), pix.
- A **coroa** é o marcador da marca: substitui bullet em listas de manifesto, marca o item de menu ativo e o selo "DROP".

---

## 9. Componentes

| Componente | Especificação |
|---|---|
| **Barra de anúncio** | 32 px, `--grafite`, rótulo 11 px. Conteúdo rotativo: condição de frete · parcelamento · contagem do drop. Valores só com dado real *[preço do frete grátis: dado ainda não disponível]* |
| **Header** | 64 px, fixo, fundo `--preto-asfalto` 90% + blur. Logo à esquerda, menu central (desktop), busca/conta/sacola à direita. Contador da sacola: círculo `--azul-015` |
| **Botão primário** | Fundo `--azul-015`, texto branco, rótulo caixa-alta, altura 52 px, largura total no mobile. Hover: `--azul-neon` + glow. Um por tela |
| **Botão secundário** | Transparente, borda 1 px `--texto`, texto `--texto`. Hover: borda `--azul-015` |
| **Card de produto** | Imagem 1:1 (as fotos atuais são de camiseta aberta, mais larga que alta) sobre `--grafite-2`; troca para foto das costas no hover (desktop). Abaixo: nome (`--fs-h3`, caixa-alta), cor, preço, "ou Nx de R$ X" se houver parcelamento. Selo no canto: NOVO (azul) · ÚLTIMAS UNIDADES (ouro) · ESGOTADO (cinza, imagem 40% opacidade). Peça de revenda: etiqueta ORIGINAL no canto direito |
| **Seletor de tamanho** | **Botões**, um por tamanho, nunca dropdown. 48×48 px mín. Esgotado: riscado + clicável para "avise-me". Link "Tabela de medidas" colado ao seletor |
| **Seletor de cor** | Círculos 28 px com a cor real + nome ao lado do selecionado |
| **Tabela de medidas** | Modal/sheet que abre na mesma página (voltar fecha o modal, não sai do produto). Medidas da peça em cm + como medir + link WhatsApp |
| **Sacola** | Drawer lateral (desktop) / sheet inferior (mobile). Barra de progresso até frete grátis, se houver. Botão primário "FINALIZAR COMPRA" |
| **Campos** | Fundo `--grafite-2`, borda `--linha`, foco borda `--azul-neon` 1 px. Rótulo sempre visível acima (não só placeholder). Erro em `--erro` abaixo do campo |
| **Contador de drop** | Archivo `wdth 125`, tabular, DD : HH : MM : SS, separador `--azul-015` |
| **Toast** | `--grafite-2`, borda esquerda 2 px (azul/sucesso/erro), 4 s |

---

## 10. Movimento

- Transições 160–240 ms, `cubic-bezier(.2,.7,.2,1)`.
- Hover de card: imagem escala 1,03 + borda azul acende.
- Hero: brilho azul pulsando lento (4 s) atrás do título — referência às luzes das cenas.
- Sem scroll-jacking. Sem animação que atrase o botão de compra.
- `prefers-reduced-motion`: desliga pulsação, parallax e troca automática de banner.

**Personalização v2 (escolhida no painel de referências):**

| Efeito | Onde | Regra |
|---|---|---|
| Revelar na rolagem | títulos de seção (linha a linha), cards, fotos editoriais | Só CSS (`animation-timeline: view()`). Sobe 32 px + opacidade; foto entra de 1,14 → 1. Nunca na galeria do produto |
| Texto que se decodifica | títulos das portas, drop, contador, carimbo ESGOTADO | 450–900 ms, resolve da esquerda para a direita, letras temporárias em `--azul-neon`. Largura de cada letra travada |
| Peça voa para a sacola | botão "Adicionar" | 700 ms em arco até o ícone; o número pula 560 ms. Sem drawer automático |
| Portas da home | ULTRA × Originais | Mesmo tamanho de título (10,5 % da largura da porta). Hover abre a porta para 1,22 fr em 600 ms |
| Lupa | foto principal do produto | Círculo de 210 px, zoom 2,6×, borda `--azul-neon`. Toque abre tela cheia |
| Brutto como guia | sacola vazia, 404, tabela de medidas, Pix perto de vencer, pedido pago, arquivo vazio | Avatar redondo + balão; fala curta, primeira pessoa |

---

## 11. Voz

**Como fala:** curto, direto, primeira pessoa do plural, caixa-alta em títulos. Gíria de rua com moderação — uma expressão por bloco, não em cada frase. Português do Brasil.

| Faça | Evite |
|---|---|
| "DA RUA, PRA RUA." | "Moda urbana de qualidade premium para você" |
| "Garantiu a sua. Agora é com a gente: postamos em X dias úteis." | "Seu pedido foi recebido com sucesso!" |
| "Esgotou. Avisa quando voltar?" | "Produto indisponível no momento." |
| "Não serviu? Troca em até 7 dias." | Texto jurídico no meio da página de produto |
| "Sacola vazia. O Brutto tá de olho." | "Seu carrinho está vazio." |

**Onde a voz baixa o volume:** checkout, políticas, mensagens de erro de pagamento. Ali é claro e neutro — a pessoa está entregando dinheiro e dados.

Microcopy fixa:

- Botão de compra: `ADICIONAR À SACOLA`
- Checkout: `FINALIZAR COMPRA` → `PAGAR COM PIX` / `PAGAR COM CARTÃO`
- Pix: "Copie o código ou escaneie o QR. Vale por 30 min." *[tempo de expiração: configurar no gateway]*
- Confirmação: "PEDIDO #0000 CONFIRMADO."

---

## 12. Tokens CSS

```css
:root{
  /* cor */
  --preto-asfalto:#050507; --grafite:#0B0C11; --grafite-2:#101118; --linha:#23252E;
  --texto:#F2F3F5; --texto-2:#A3A8B3; --texto-3:#7B8090;
  --azul-015:#0542F4; --azul-neon:#4D86FF; --azul-noite:#0A1A75;
  --ouro-coroa:#D9B066; --erro:#E5484D; --sucesso:#3DD68C;
  --glow-azul:0 0 24px rgba(5,66,244,.35);

  /* tipo */
  --font:"Archivo",system-ui,sans-serif;
  --font-marker:"Permanent Marker",cursive;
  --fs-hero:clamp(44px,8vw,96px); --fs-h1:clamp(32px,5vw,56px);
  --fs-h2:clamp(22px,3vw,32px); --fs-h3:clamp(16px,1.4vw,18px);
  --fs-body:clamp(15px,1.1vw,16px); --fs-label:clamp(11px,.9vw,12px);
  --fs-price:clamp(18px,1.8vw,22px);
  --track-label:.18em;

  /* espaço e forma */
  --s1:4px; --s2:8px; --s3:12px; --s4:16px; --s5:24px; --s6:32px; --s7:48px; --s8:64px; --s9:96px;
  --container:1320px; --radius:2px;
  --ease:cubic-bezier(.2,.7,.2,1); --dur:200ms;
}
```

Google Fonts:
`https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=Permanent+Marker&display=swap`
