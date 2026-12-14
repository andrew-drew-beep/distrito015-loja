import { loja } from "./config";

export type Cor = { id: string; nome: string; hex: string };
export type Medida = { largura: number | null; comprimento: number | null; manga: number | null };
export type Imagem = { src: string; alt: string; tipo: "frente" | "costas" | "close" | "flatlay" | "cores" };

export type Produto = {
  slug: string;
  nome: string;
  tipo: "propria" | "revenda"; // revenda = peça original comprada em loja oficial após o pedido
  marca: string;
  linha?: string;
  resumo: string;
  detalhes: string[];
  cores: Cor[];
  tamanhos: string[];
  tamanhosEsgotados?: string[];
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

const imgs = (slug: string, nome: string): Imagem[] => [
  { src: `/produtos/${slug}/frente.webp`, alt: `${nome} — frente`, tipo: "frente" },
  { src: `/produtos/${slug}/costas.webp`, alt: `${nome} — costas`, tipo: "costas" },
  { src: `/produtos/${slug}/close.webp`, alt: `${nome} — detalhe da estampa`, tipo: "close" },
  { src: `/produtos/${slug}/cores.webp`, alt: `${nome} — cores disponíveis`, tipo: "cores" },
  { src: `/produtos/${slug}/flatlay.webp`, alt: `${nome} — todas as cores`, tipo: "flatlay" },
];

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

const revenda = (p: Partial<Produto> & Pick<Produto, "slug" | "nome" | "marca" | "resumo">): Produto => ({
  ...base,
  tipo: "revenda",
  detalhes: ["Logo pequeno centralizado na frente", "Arte grande nas costas", "Modelagem oversized"],
  cores: [CORES.offwhite, CORES.bege, CORES.preto],
  imagens: imgs(p.slug, p.nome),
  video: `/produtos/${p.slug}/video.mp4`,
  pendencias: [
    "Referência do modelo na loja oficial",
    "Fotos da peça oficial (as imagens atuais são do catálogo)",
  ],
  ...p,
});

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
    imagens: imgs("gangster", "Camiseta Gangster"),
    video: "/produtos/gangster/video.mp4",
    selo: "NOVO",
    pendencias: ["Preço", "Grade e medidas", "Composição do tecido", "Peso e dimensões da embalagem"],
  },
  revenda({
    slug: "lakers-kobe",
    nome: "Camiseta Lakers Kobe 24",
    marca: "NBA · Los Angeles Lakers",
    resumo: "Logo Lakers na frente, ilustração do Kobe 24 nas costas.",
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
  return catalogo.filter(
    (p) => p.ativo && (loja.modo === "demo" || p.tipo === "propria" || Boolean(p.refOficial))
  );
}

export function produtoPorSlug(slug: string): Produto | undefined {
  return produtosVisiveis().find((p) => p.slug === slug);
}

export { brl } from "./formato";
