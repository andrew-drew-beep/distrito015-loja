import { loja } from "./config";

export type Cor = { id: string; nome: string; hex: string };
export type Medida = { largura: number | null; comprimento: number | null; manga: number | null };
export type Imagem = {
  src: string;
  alt: string;
  tipo: "frente" | "costas" | "close" | "flatlay" | "cor";
  cor?: string; // só aparece na galeria quando esta cor está escolhida
  baixa?: boolean; // recorte do catálogo em baixa resolução (até chegar a foto em alta)
};

export type Historia = {
  titulo: string;
  elementos: string[]; // o que está na arte (descrito a partir da peça)
  frase: string | null; // texto impresso na peça
  autor: string | null; // dado ainda não disponível
  significado: string | null; // dado ainda não disponível
  imagem: string;
};

export type Produto = {
  slug: string;
  nome: string;
  tipo: "propria" | "revenda"; // revenda = peça original comprada em loja oficial após o pedido
  marca: string;
  linha?: string;
  resumo: string;
  detalhes: string[];
  cores: Cor[];
  corPrincipal: string; // cor das fotos em alta (frente/costas)
  tamanhos: string[];
  tamanhosEsgotados?: string[];
  esgotadosSoDemo?: boolean; // esgotado marcado só para testar o "avise-me" no modo demo
  gradeProvisoria: boolean; // true enquanto o cliente não confirmar a grade
  medidas: Record<string, Medida> | null; // medidas da PEÇA em cm — dado ainda não disponível
  composicao: string | null; // dado ainda não disponível
  precoCentavos: number;
  precoTeste: boolean; // true = valor só para testar o fluxo; trocar pelo preço real
  imagens: Imagem[];
  video?: string;
  refOficial: string | null; // revenda: modelo/código na loja oficial. Obrigatório em produção
  prazoDiasUteis: number | null; // prazo até a postagem — dado ainda não disponível
  embalagem: { pesoKg: number; larguraCm: number; alturaCm: number; comprimentoCm: number } | null;
  selo?: "NOVO" | "ÚLTIMAS UNIDADES" | "ESGOTADO";
  historia?: Historia;
  ativo: boolean;
  pendencias?: string[]; // avisos internos exibidos só no modo demo
};

const CORES = {
  preto: { id: "preto", nome: "Preto", hex: "#111114" },
  offwhite: { id: "off-white", nome: "Off white", hex: "#ECE8DF" },
  branco: { id: "branco", nome: "Branco", hex: "#F5F5F3" },
  bege: { id: "bege", nome: "Bege", hex: "#C4A27A" },
} satisfies Record<string, Cor>;

const GRADE = ["P", "M", "G", "GG"]; // provisória — confirmar com o cliente

/**
 * Galeria por cor: a cor principal usa frente/costas em alta; as outras usam o recorte
 * de cada cor tirado do cartão do catálogo (baixa resolução, marcado como pendência).
 * Close e flatlay aparecem em todas as cores.
 */
const imgs = (slug: string, nome: string, cores: Cor[], principal: string): Imagem[] => [
  { src: `/produtos/${slug}/frente.webp`, alt: `${nome} — frente`, tipo: "frente", cor: principal },
  { src: `/produtos/${slug}/costas.webp`, alt: `${nome} — costas`, tipo: "costas", cor: principal },
  ...cores
    .filter((c) => c.id !== principal)
    .map((c): Imagem => ({ src: `/produtos/${slug}/cor-${c.id}.webp`, alt: `${nome} — ${c.nome}, frente e costas`, tipo: "cor", cor: c.id, baixa: true })),
  { src: `/produtos/${slug}/close.webp`, alt: `${nome} — detalhe da estampa`, tipo: "close" },
  { src: `/produtos/${slug}/flatlay.webp`, alt: `${nome} — todas as cores`, tipo: "flatlay" },
];

/** Imagens visíveis para uma cor: as da cor + as compartilhadas. */
export function imagensDaCor(p: Produto, cor: string): Imagem[] {
  return p.imagens.filter((i) => !i.cor || i.cor === cor);
}

const base = {
  tamanhos: GRADE,
  gradeProvisoria: true,
  medidas: null,
  composicao: null,
  precoCentavos: 100,
  precoTeste: true,
  refOficial: null,
  prazoDiasUteis: null,
  embalagem: null,
  ativo: true,
};

const revenda = (p: Partial<Produto> & Pick<Produto, "slug" | "nome" | "marca" | "resumo">): Produto => {
  const principal = p.corPrincipal ?? "preto";
  const cores = p.cores ?? ordenar([CORES.offwhite, CORES.bege, CORES.preto], principal);
  return {
    ...base,
    tipo: "revenda",
    detalhes: ["Logo pequeno centralizado na frente", "Arte grande nas costas", "Modelagem oversized"],
    cores,
    corPrincipal: principal,
    imagens: imgs(p.slug, p.nome, cores, principal),
    video: `/produtos/${p.slug}/video.mp4`,
    pendencias: [
      "Referência do modelo na loja oficial",
      "Fotos da peça oficial (as imagens atuais são do catálogo)",
      "Foto em alta de cada cor (off white e bege hoje são recortes do catálogo)",
    ],
    ...p,
  };
};

/** A cor principal vai primeiro: é a que abre selecionada e bate com a foto. */
function ordenar(cores: Cor[], principal: string) {
  return [...cores].sort((a, b) => Number(b.id === principal) - Number(a.id === principal));
}

export const catalogo: Produto[] = [
  {
    ...base,
    slug: "gangster",
    nome: "Camiseta Gangster",
    tipo: "propria",
    marca: "Distrito015",
    linha: "ULTRA",
    resumo: "Peça da linha ULTRA. Arte grande nas costas, assinatura pequena na frente.",
    detalhes: [
      "Logo GANGSTER pequeno, centralizado na frente",
      "Arte nas costas em alto nível de detalhe",
      "Detalhe bordado na manga",
      "Etiqueta interna ULTRA",
      "Patch West Universe na barra",
      "Modelagem oversized",
    ],
    cores: [CORES.preto, CORES.branco, CORES.bege],
    corPrincipal: "preto",
    imagens: imgs("gangster", "Camiseta Gangster", [CORES.preto, CORES.branco, CORES.bege], "preto"),
    video: "/produtos/gangster/video.mp4",
    selo: "NOVO",
    // Só no modo demo, para testar o "avise-me quando voltar". Em produção não há esgotado até a marca informar.
    tamanhosEsgotados: ["GG"],
    esgotadosSoDemo: true,
    historia: {
      titulo: "Gangster",
      elementos: [
        "GANGSTER em letra gótica: pequeno na frente, gigante nas costas",
        "Figura de balaclava com \"Los angeles\" bordado na touca",
        "Cruz, tatuagens nos dedos e correntes douradas com placa",
        "Patch WEST UNIVERSE fechando a arte",
      ],
      frase: "Miracles happen every day. You just have to be the one to do it, and make things will come.",
      autor: null,
      significado: null,
      imagem: "/produtos/gangster/close.webp",
    },
    pendencias: [
      "Preço",
      "Grade e medidas",
      "Composição do tecido",
      "Peso e dimensões da embalagem",
      "Quem desenhou a arte e o que ela significa (bloco \"A estampa\")",
      "Foto em alta de cada cor (branco e bege hoje são recortes do catálogo)",
      "GG aparece esgotado só no modo demo, para testar o \"avise-me\"",
    ],
  },
  revenda({
    slug: "lakers-kobe",
    nome: "Camiseta Lakers Kobe 24",
    marca: "NBA · Los Angeles Lakers",
    resumo: "Logo Lakers na frente, ilustração do Kobe 24 nas costas.",
    corPrincipal: "off-white",
  }),
  revenda({
    slug: "chicago",
    nome: "Camiseta Chicago Bulls",
    marca: "NBA · Chicago Bulls",
    resumo: "Logo Chicago Bulls na frente, CHICAGO em arco nas costas.",
    pendencias: [
      "Referência do modelo na loja oficial",
      "A ficha do catálogo mostra etiqueta e patch DISTRITO015 — peça oficial NBA não tem essa etiqueta",
      "Fotos da peça oficial (as imagens atuais são do catálogo)",
    ],
  }),
  revenda({
    slug: "nike",
    nome: "Camiseta Nike Swoosh",
    marca: "Nike",
    resumo: "Swoosh pequeno na frente, NIKE grande nas costas.",
  }),
  revenda({
    slug: "lakers",
    nome: "Camiseta Los Angeles Lakers",
    marca: "NBA · Los Angeles Lakers",
    resumo: "Logo Lakers na frente, LAKERS em toda a largura das costas.",
  }),
  revenda({
    slug: "adidas",
    nome: "Camiseta adidas Trefoil",
    marca: "adidas",
    resumo: "Trefoil pequeno na frente, adidas em arco nas costas.",
  }),
  revenda({
    slug: "nike-supreme",
    nome: "Camiseta Nike × Supreme",
    marca: "Nike × Supreme",
    resumo: "Swoosh pequeno na frente, Supreme em vermelho nas costas.",
  }),
];

/** Em produção, peça de revenda só aparece com referência oficial preenchida. */
export function produtosVisiveis(): Produto[] {
  return catalogo
    .filter((p) => p.ativo && (loja.modo === "demo" || p.tipo === "propria" || Boolean(p.refOficial)))
    .map((p) => (p.esgotadosSoDemo && loja.modo !== "demo" ? { ...p, tamanhosEsgotados: [] } : p));
}

export function produtoPorSlug(slug: string): Produto | undefined {
  return produtosVisiveis().find((p) => p.slug === slug);
}

export { brl } from "./formato";
