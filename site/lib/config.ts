// Configuração da loja. Tudo que depende do cliente vem de variável de ambiente.
// Campo vazio = "dado ainda não disponível": a interface esconde ou sinaliza, nunca inventa.

const env = (k: string) => {
  const v = process.env[k];
  return v && v.trim() !== "" ? v.trim() : null;
};
const modoDemo = () => (env("LOJA_MODO") ?? "demo") !== "producao";

export const loja = {
  nome: "Distrito015",
  cidade: "Sorocaba — SP",
  // "demo": catálogo completo, preços/frete de teste e pagamento simulado se faltarem chaves.
  // "producao": exige chaves reais e esconde peças de revenda sem referência oficial.
  modo: (env("LOJA_MODO") ?? "demo") as "demo" | "producao",
  siteUrl: env("NEXT_PUBLIC_SITE_URL") ?? "http://localhost:3000",

  // Decreto 7.962/2013, art. 2º — obrigatórios no rodapé
  razaoSocial: env("LOJA_RAZAO_SOCIAL"),
  documento: env("LOJA_CNPJ_CPF"),
  endereco: env("LOJA_ENDERECO"),
  email: env("LOJA_EMAIL"),
  // Contato informado pela marca (dez/2026). A variável de ambiente, se existir, tem prioridade.
  telefone: env("LOJA_TELEFONE") ?? "(15) 99190-1931",
  whatsapp: env("NEXT_PUBLIC_WHATSAPP") ?? "5515991901931", // só dígitos, com DDI
  instagram: env("NEXT_PUBLIC_INSTAGRAM") ?? "distrito015", // usuário sem @

  // Condições comerciais (vazias até o cliente definir)
  parcelasSemJuros: env("PARCELAS_SEM_JUROS") ? Number(env("PARCELAS_SEM_JUROS")) : null,
  // Sem parcelamento por enquanto (decisão da marca): cartão só à vista. MAX_PARCELAS libera depois.
  maxParcelas: env("MAX_PARCELAS") ? Number(env("MAX_PARCELAS")) : 1,
  pixExpiraMin: env("PIX_EXPIRA_MIN") ? Number(env("PIX_EXPIRA_MIN")) : 30,
  // Lembrete por e-mail quando faltar este tempo para o Pix vencer.
  pixLembreteMin: env("PIX_LEMBRETE_MIN") ? Number(env("PIX_LEMBRETE_MIN")) : 10,

  // Desconto no Pix (% sobre as peças, não sobre o frete). Vazio em produção = sem desconto.
  // No modo demo usa 5% como VALOR DE TESTE: a marca define o número real.
  // Referência de custo (Mercado Pago): Pix 0,99% × cartão 3,99%–4,98%.
  descontoPixPct: env("DESCONTO_PIX_PCT") ? Number(env("DESCONTO_PIX_PCT")) : modoDemo() ? 5 : null,
  descontoPixTeste: !env("DESCONTO_PIX_PCT"),

  // Frete grátis a partir de um subtotal (em reais). Vazio em produção = sem frete grátis.
  // No modo demo usa R$ 3,00 como valor de teste para exercitar o frete grátis.
  freteGratisMinCentavos: env("FRETE_GRATIS_MIN")
    ? Math.round(Number(env("FRETE_GRATIS_MIN")) * 100)
    : modoDemo()
      ? 300
      : null,
  freteGratisTeste: !env("FRETE_GRATIS_MIN"),

  // Entrega no mesmo dia em Sorocaba (CEP 18000-001 a 18109-999), com taxa fixa.
  // TAXA_ENTREGA_LOCAL em reais. Vazia = "taxa a confirmar" no modo demo; em produção bloqueia o checkout.
  entregaLocalTaxaCentavos: env("TAXA_ENTREGA_LOCAL") ? Math.round(Number(env("TAXA_ENTREGA_LOCAL")) * 100) : null,

  // Drop ULTRA — Piloto (ISO 8601 com fuso, ex.: 2027-01-20T20:00:00-03:00)
  dropData: env("NEXT_PUBLIC_DROP_DATA"),

  avisoMarcas:
    "Nike, Adidas, Supreme, NBA e demais marcas citadas pertencem aos seus titulares. " +
    "A Distrito015 revende peças originais adquiridas em canais oficiais e não é afiliada a essas marcas.",
};

export const integracoes = {
  mpPublicKey: env("NEXT_PUBLIC_MP_PUBLIC_KEY"),
  mpAccessToken: env("MP_ACCESS_TOKEN"),
  mpWebhookSecret: env("MP_WEBHOOK_SECRET"),
  supabaseUrl: env("SUPABASE_URL"),
  supabaseServiceKey: env("SUPABASE_SERVICE_ROLE_KEY"),
  melhorEnvioToken: env("MELHOR_ENVIO_TOKEN"),
  melhorEnvioSandbox: env("MELHOR_ENVIO_SANDBOX") === "1",
  cepOrigem: env("CEP_ORIGEM") ?? "18086000",
  resendKey: env("RESEND_API_KEY"),
  emailRemetente: env("EMAIL_REMETENTE"), // ex.: "Distrito015 <pedidos@distrito015.com.br>"
  emailLojista: env("EMAIL_LOJISTA"),
  adminSenha: env("ADMIN_SENHA"),
  adminSegredo: env("ADMIN_SEGREDO") ?? env("ADMIN_SENHA"),
  // Protege /api/cron/* (lembrete de Pix). Chamado pelo pg_cron do Supabase ou pelo Vercel Cron.
  cronSegredo: env("CRON_SECRET"),
};

export const pagamentoReal = () => Boolean(integracoes.mpAccessToken && integracoes.mpPublicKey);
export const freteReal = () => Boolean(integracoes.melhorEnvioToken && integracoes.cepOrigem);

export const waLink = (texto: string) =>
  loja.whatsapp ? `https://wa.me/${loja.whatsapp}?text=${encodeURIComponent(texto)}` : null;
