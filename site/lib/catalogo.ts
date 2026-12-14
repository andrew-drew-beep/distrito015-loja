import { loja } from "./config";

export type Cor = { id: string; nome: string; hex: string };
export type Medida = { largura: number | null; comprimento: number | null; manga: number | null };
export type OrigemMidia = "mockup" | "recorte" | "video";
export type Imagem = {
  src: string;
  alt: string;
  legenda: string;
  tipo: "frente" | "costas" | "close" | "cor" | "angulo" | "detalhe";
  cor?: string;
  origem?: OrigemMidia;
};

type VideoProduto = { src: string; cor: string; poster: string };

export type Historia = {
  titulo: string;
  elementos: string[];
  frase: string | null;
  autor: string | null;
  significado: string | null;
  imagem: string;
};

export type Produto = {
  slug: string;
  nome: string;
  tipo: "propria" | "revenda";
  marca: string;
  linha?: string;
  resumo: string;
  detalhes: string[];
  cores: Cor[];
  corPrincipal: string;
  tamanhos: string[];
  tamanhosEsgotados?: string[];
  esgotadosSoDemo?: boolean;
  gradeProvisoria: boolean;
  medidas: Record<string, Medida> | null;
  composicao: string | null;
  precoCentavos: number;
  precoTeste: boolean;
  imagens: Imagem[];
  video?: VideoProduto;
  refOficial: string | null;
  prazoDiasUteis: number | null;
  embalagem: { pesoKg: number; larguraCm: number; alturaCm: number; comprimentoCm: number } | null;
  selo?: "NOVO" | "ÚLTIMAS UNIDADES" | "ESGOTADO";
  historia?: Historia;
  ativo: boolean;
  pendencias?: string[];
};

const CORES = {
  preto: { id: "preto", nome: "Preto", hex: "#111114" },
  offwhite: { id: "off-white", nome: "Off-white", hex: "#ECE8DF" },
  branco: { id: "branco", nome: "Branco", hex: "#F5F5F3" },
  bege: { id: "bege", nome: "Bege", hex: "#C4A27A" },
} as const satisfies Record<string, Cor>;

type Vista = {
  arquivo: string;
  titulo: string;
  tipo: Imagem["tipo"];
  cor: Cor;
  origem: OrigemMidia;
};

type Acervo = {
  poster: string;
  corVideo?: Cor;
  adicionais?: Vista[];
  alternativas?: "costas" | "pares";
};

function midiasDoAcervo(slug: string, nome: string, principal: Cor, cores: Cor[], acervo: Acervo) {
  const pasta = `/produtos/${slug}`;
  const vistas: Vista[] = [
    { arquivo: "frente.webp", titulo: "Frente", tipo: "frente", cor: principal, origem: "mockup" },
    { arquivo: "costas.webp", titulo: "Costas", tipo: "costas", cor: principal, origem: "mockup" },
  ];

  for (const cor of cores) {
    if (cor.id === principal.id) continue;
    const soCostas = acervo.alternativas === "costas";
    vistas.push({
      arquivo: `cor-${cor.id}.webp`,
      titulo: soCostas ? "Costas" : "Frente e costas",
      tipo: soCostas ? "costas" : "cor",
      cor,
      origem: "recorte",
    });
  }

  vistas.push(
    { arquivo: "close.webp", titulo: "Detalhe da estampa", tipo: "close", cor: principal, origem: "mockup" },
    ...(acervo.adicionais ?? []),
  );

  const imagens: Imagem[] = vistas.map(({ arquivo, titulo, tipo, cor, origem }) => ({
    src: `${pasta}/${arquivo}`,
    alt: `${nome} · ${titulo.toLowerCase()} · ${cor.nome}`,
    legenda: `${titulo} · ${cor.nome}`,
    tipo,
    cor: cor.id,
    origem,
  }));

  return {
    imagens,
    video: { src: `${pasta}/video.mp4`, cor: (acervo.corVideo ?? principal).id, poster: `${pasta}/${acervo.poster}` },
  };
}

export function imagensDaCor(p: Produto, cor: string): Imagem[] {
  return p.imagens.filter((i) => !i.cor || i.cor === cor);
}

export function revendaEmValidacao(p: Pick<Produto, "tipo" | "refOficial">): boolean {
  return p.tipo === "revenda" && !p.refOficial;
}

const base = {
  tamanhos: ["P", "M", "G", "GG"],
  gradeProvisoria: true,
  medidas: null,
  composicao: null,
  precoTeste: false,
  refOficial: null,
  prazoDiasUteis: null,
  embalagem: null,
  ativo: true,
};

const coresGangster = [CORES.preto, CORES.branco, CORES.bege];
const pendenciasRevenda = [
  "SKU exato e link da peça em canal oficial",
  "Fotos reais da frente e das costas por cor, mais etiqueta do fabricante",
  "Grade, medidas da peça, composição, gramatura e técnica da estampa",
];

function revenda(
  dados: Pick<Produto, "slug" | "nome" | "marca" | "resumo" | "detalhes" | "precoCentavos">,
  acervo: Acervo,
  principal: Cor = CORES.preto,
  pendencia?: string,
): Produto {
  const cores = [principal, ...[CORES.offwhite, CORES.bege, CORES.preto].filter((c) => c.id !== principal.id)];
  return {
    ...base,
    ...dados,
    tipo: "revenda",
    cores,
    corPrincipal: principal.id,
    ...midiasDoAcervo(dados.slug, dados.nome, principal, cores, acervo),
    pendencias: pendencia ? [...pendenciasRevenda, pendencia] : pendenciasRevenda,
  };
}

export const catalogo: Produto[] = [
  {
    ...base,
    slug: "gangster",
    nome: "Camiseta Gangster",
    precoCentavos: 10999,
    tipo: "propria",
    marca: "Distrito015",
    linha: "ULTRA",
    resumo: "Assinatura gótica no peito. Nas costas, uma figura de balaclava e correntes douradas.",
    detalhes: [
      "Gola redonda e mangas amplas no mockup",
      "Lettering GANGSTER pequeno na frente e em destaque nas costas",
      "A ficha visual mostra etiqueta ULTRA e patch West Universe",
    ],
    cores: coresGangster,
    corPrincipal: CORES.preto.id,
    ...midiasDoAcervo("gangster", "Camiseta Gangster", CORES.preto, coresGangster, {
      poster: "vista-lateral.webp",
      adicionais: [
        { arquivo: "vista-lateral.webp", titulo: "Lateral", tipo: "angulo", cor: CORES.preto, origem: "video" },
        { arquivo: "detalhe-etiqueta.webp", titulo: "Etiqueta interna", tipo: "detalhe", cor: CORES.preto, origem: "recorte" },
        { arquivo: "detalhe-patch.webp", titulo: "Patch de barra", tipo: "detalhe", cor: CORES.preto, origem: "recorte" },
      ],
    }),
    selo: "NOVO",
    tamanhosEsgotados: ["GG"],
    esgotadosSoDemo: true,
    historia: {
      titulo: "Gangster",
      elementos: [
        "Letra gótica no peito e na parte alta das costas",
        "Balaclava com a inscrição Los Angeles",
        "Cruz, tatuagens nos dedos e correntes douradas",
        "West Universe na parte inferior da composição",
      ],
      frase: "Miracles happen every day. You just have to be the one to do it, and make things will come.",
      autor: null,
      significado: null,
      imagem: "/produtos/gangster/arte-costas.webp",
    },
    pendencias: [
      "Confirmar grade, medidas, composição, gramatura e técnica da estampa",
      "Confirmar aplicação do bordado na manga, etiqueta e patch na peça física",
      "Confirmar autoria e origem da arte com a marca",
      "Fotografar frente, costas e caimento da peça física em cada cor",
      "Confirmar prazo de postagem, peso e dimensões da embalagem",
      "GG esgotado apenas para testar o avise-me no MVP",
    ],
  },
  revenda({
    slug: "lakers-kobe",
    nome: "Camiseta Lakers Kobe 24",
    precoCentavos: 9999,
    marca: "NBA · Los Angeles Lakers",
    resumo: "Lakers no peito e ilustração do Kobe com o número 24 nas costas, em roxo e dourado.",
    detalhes: ["Assinatura Lakers pequena na frente", "Arte de costas com Kobe e o número 24", "O mockup off-white é a vista principal"],
  }, {
    poster: "poster-off-white.webp",
  }, CORES.offwhite, "Conferir a ilustração e o número 24 com a galeria do SKU escolhido"),
  revenda({
    slug: "chicago",
    nome: "Camiseta Chicago Bulls",
    precoCentavos: 8999,
    marca: "NBA · Chicago Bulls",
    resumo: "Emblema Bulls no peito. Nas costas, CHICAGO em arco, touro vermelho e marca da NBA.",
    detalhes: ["Emblema pequeno do Chicago Bulls na frente", "Lettering CHICAGO em arco acima do touro nas costas", "As fichas off-white e bege mostram apenas as costas"],
  }, {
    poster: "costas-video-bege.webp",
    corVideo: CORES.bege,
    alternativas: "costas",
    adicionais: [
      { arquivo: "costas-video-bege.webp", titulo: "Costas em movimento", tipo: "angulo", cor: CORES.bege, origem: "video" },
    ],
  }, CORES.preto, "A ficha enviada combina símbolos NBA com etiqueta e patch Distrito015. Confirmar qual peça seria entregue"),
  revenda({
    slug: "nike",
    nome: "Camiseta Nike Swoosh",
    precoCentavos: 9999,
    marca: "Nike",
    resumo: "Swoosh pequeno no peito. Nas costas, o lettering NIKE é atravessado pelo Swoosh.",
    detalhes: ["Swoosh branco pequeno na frente do mockup preto", "Marca NIKE grande nas costas", "O vídeo recebido mostra a versão preta"],
  }, {
    poster: "vista-costas.webp",
    adicionais: [{ arquivo: "vista-costas.webp", titulo: "Ângulo das costas", tipo: "angulo", cor: CORES.preto, origem: "video" }],
  }),
  revenda({
    slug: "lakers",
    nome: "Camiseta Los Angeles Lakers",
    precoCentavos: 8999,
    marca: "NBA · Los Angeles Lakers",
    resumo: "Emblema Lakers no peito e lettering roxo com contorno dourado nas costas.",
    detalhes: ["Emblema do time pequeno na frente", "LAKERS em destaque nas costas", "Arte tipográfica em roxo e dourado"],
  }, {
    poster: "vista-costas.webp",
    adicionais: [{ arquivo: "vista-costas.webp", titulo: "Ângulo das costas", tipo: "angulo", cor: CORES.preto, origem: "video" }],
  }),
  revenda({
    slug: "adidas",
    nome: "Camiseta adidas Trefoil",
    precoCentavos: 8999,
    marca: "adidas",
    resumo: "Trefoil pequeno no peito e lettering adidas amplo, em arco, nas costas.",
    detalhes: ["Trefoil pequeno na frente", "Lettering adidas em arco próximo aos ombros", "Arte branca no mockup preto"],
  }, {
    poster: "vista-costas.webp",
    adicionais: [{ arquivo: "vista-costas.webp", titulo: "Ângulo das costas", tipo: "angulo", cor: CORES.preto, origem: "video" }],
  }),
  revenda({
    slug: "nike-supreme",
    nome: "Camiseta Nike × Supreme",
    precoCentavos: 8999,
    marca: "Nike × Supreme",
    resumo: "Swoosh pequeno no peito e a palavra Supreme em vermelho nas costas.",
    detalhes: ["Swoosh branco na frente do mockup preto", "Lettering Supreme vermelho nas costas", "Vista lateral da versão preta disponível na galeria"],
  }, {
    poster: "vista-lateral.webp",
    adicionais: [{ arquivo: "vista-lateral.webp", titulo: "Lateral", tipo: "angulo", cor: CORES.preto, origem: "video" }],
  }, CORES.preto, "Vincular a variante do mockup ao lançamento oficial antes de ativar a peça"),
];

export function produtosVisiveis(): Produto[] {
  return catalogo
    .filter((p) => p.ativo && (loja.modo === "demo" || !revendaEmValidacao(p)))
    .map((p) => (p.esgotadosSoDemo && loja.modo !== "demo" ? { ...p, tamanhosEsgotados: [] } : p));
}

export function produtoPorSlug(slug: string): Produto | undefined {
  return produtosVisiveis().find((p) => p.slug === slug);
}

export { brl } from "./formato";
