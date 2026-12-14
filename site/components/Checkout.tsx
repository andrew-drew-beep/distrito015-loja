"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BarraFreteGratis, useSacola } from "./Sacola";
import { brl, cpfValido, formatarCep, formatarCpf, formatarTelefone, soDigitos } from "@/lib/formato";
import type { OpcaoFrete } from "@/lib/tipos";
import { IconeCadeado, IconeCartao, IconePix, IconeSacola } from "./Icones";

const PagamentoMP = dynamic(() => import("./PagamentoMP"), { ssr: false });

type Props = { pagamentoReal: boolean; publicKey: string | null; maxParcelas: number };
type Pedido = { id: string; token: string; totalCentavos: number; descontoPixCentavos: number; email: string };
type Metodo = "pix" | "cartao";

const UFS = "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" ");

export function Checkout({ pagamentoReal, publicKey, maxParcelas }: Props) {
  const s = useSacola();
  const router = useRouter();
  const [f, setF] = useState({ email: "", nome: "", cpf: "", telefone: "", cep: "", rua: "", numero: "", complemento: "", bairro: "", cidade: "", uf: "" });
  const [erros, setErros] = useState<Record<string, string>>({});
  const [opcoes, setOpcoes] = useState<OpcaoFrete[] | null>(null);
  const [freteId, setFreteId] = useState<string>("");
  const [freteMsg, setFreteMsg] = useState("");
  const [aceite, setAceite] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erroGeral, setErroGeral] = useState("");
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [metodo, setMetodo] = useState<Metodo | null>(null);

  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }));
  const frete = opcoes?.find((o) => o.id === freteId) ?? null;
  // Antes do pedido: conta do navegador. Depois: valores que o servidor devolveu.
  const totalCartao = pedido ? pedido.totalCentavos : s.subtotalCentavos + (frete?.precoCentavos ?? 0);
  const descontoPix = pedido ? pedido.descontoPixCentavos : s.descontoPixCentavos;
  const totalPix = totalCartao - descontoPix;
  const total = metodo === "pix" ? totalPix : totalCartao;
  const assinatura = useMemo(() => JSON.stringify(s.itens), [s.itens]);

  // CEP completo → ViaCEP preenche o endereço e o frete é cotado
  useEffect(() => {
    const cep = soDigitos(f.cep);
    if (cep.length !== 8 || s.itens.length === 0) return;
    let vivo = true;
    fetch(`https://viacep.com.br/ws/${cep}/json/`)
      .then((r) => r.json())
      .then((d) => {
        if (!vivo || d.erro) return;
        setF((x) => ({ ...x, rua: x.rua || d.logradouro || "", bairro: x.bairro || d.bairro || "", cidade: d.localidade || x.cidade, uf: d.uf || x.uf }));
      })
      .catch(() => {});
    setFreteMsg("Calculando frete…");
    setOpcoes(null);
    fetch("/api/frete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cep, itens: s.itens }) })
      .then(async (r) => ({ ok: r.ok, d: await r.json() }))
      .then(({ ok, d }) => {
        if (!vivo) return;
        if (ok) {
          setOpcoes(d.opcoes);
          setFreteId(d.opcoes[0]?.id ?? "");
          setFreteMsg("");
        } else setFreteMsg(d.erro ?? "Não foi possível calcular o frete.");
      })
      .catch(() => vivo && setFreteMsg("Sem conexão para calcular o frete."));
    return () => {
      vivo = false;
    };
  }, [f.cep, assinatura, s.itens]);

  function validar() {
    const e: Record<string, string> = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "E-mail inválido.";
    if (f.nome.trim().split(/\s+/).length < 2) e.nome = "Nome e sobrenome.";
    if (!cpfValido(f.cpf)) e.cpf = "CPF inválido.";
    if (soDigitos(f.telefone).length < 10) e.telefone = "Telefone com DDD.";
    if (soDigitos(f.cep).length !== 8) e.cep = "CEP inválido.";
    if (!f.rua.trim()) e.rua = "Informe a rua.";
    if (!f.numero.trim()) e.numero = "Informe o número.";
    if (!f.bairro.trim()) e.bairro = "Informe o bairro.";
    if (!f.cidade.trim()) e.cidade = "Informe a cidade.";
    if (!f.uf) e.uf = "UF.";
    if (!freteId) e.frete = "Escolha o frete.";
    if (!aceite) e.aceite = "Aceite para continuar.";
    setErros(e);
    return Object.keys(e).length === 0;
  }

  async function irParaPagamento(ev: React.FormEvent) {
    ev.preventDefault();
    setErroGeral("");
    if (!validar()) {
      document.querySelector(".campo--erro, .campo__erro")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setEnviando(true);
    let origem: Record<string, string> = {};
    try {
      origem = JSON.parse(sessionStorage.getItem("d015_origem") ?? "{}");
    } catch {}
    const r = await fetch("/api/pedidos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        itens: s.itens,
        cliente: { nome: f.nome, email: f.email, cpf: f.cpf, telefone: f.telefone },
        endereco: { cep: f.cep, rua: f.rua, numero: f.numero, complemento: f.complemento, bairro: f.bairro, cidade: f.cidade, uf: f.uf },
        freteId,
        aceiteTermos: aceite,
        origem,
      }),
    }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    setEnviando(false);
    if (!r?.ok) return setErroGeral(d.erro ?? "Sem conexão. Tente de novo.");
    setPedido(d);
    setTimeout(() => document.getElementById("pagamento")?.scrollIntoView({ behavior: "smooth" }), 50);
  }

  async function pagar(corpo: Record<string, unknown>) {
    if (!pedido) return;
    const r = await fetch("/api/pagamentos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pedidoId: pedido.id, token: pedido.token, ...corpo }),
    }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    if (!r?.ok) {
      setErroGeral(d.erro ?? "Pagamento não processado.");
      throw new Error(d.erro);
    }
    if (d.status === "recusado") {
      setErroGeral("Pagamento recusado pelo emissor. Confira os dados, use outro cartão ou pague com Pix.");
      throw new Error("recusado");
    }
    s.limpar();
    router.push(`/pedido/${pedido.id}?t=${pedido.token}`);
  }

  if (s.pronta && s.itens.length === 0 && !pedido) {
    return (
      <section className="vazio vazio--pagina">
        <IconeSacola size={36} />
        <h2 className="display">Sua sacola está vazia</h2>
        <Link className="btn btn--primario" href="/loja">Ver peças</Link>
      </section>
    );
  }

  const campo = (k: keyof typeof f, rotulo: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}, fmt?: (v: string) => string) => (
    <div className={`campo${erros[k] ? " campo--erro" : ""}`}>
      <label htmlFor={`ck-${k}`}>{rotulo}</label>
      <input id={`ck-${k}`} value={f[k]} disabled={Boolean(pedido)} onChange={(e) => set(k, fmt ? fmt(e.target.value) : e.target.value)} {...extra} />
      {erros[k] && <span className="campo__erro">{erros[k]}</span>}
    </div>
  );

  const temTeste = s.itens.some((i) => s.catalogo[i.slug]?.precoTeste) || Boolean(frete?.teste);

  return (
    <div className="checkout">
      <form onSubmit={irParaPagamento} noValidate>
        <section className="etapa">
          <h2 className="etapa__titulo rotulo"><span className="etapa__num">1</span> Seus dados</h2>
          {campo("email", "E-mail (recebe a confirmação)", { type: "email", autoComplete: "email", inputMode: "email" })}
          {campo("nome", "Nome completo", { autoComplete: "name" })}
          <div className="grid-2">
            {campo("cpf", "CPF", { inputMode: "numeric", autoComplete: "off" }, formatarCpf)}
            {campo("telefone", "Celular / WhatsApp", { inputMode: "tel", autoComplete: "tel" }, formatarTelefone)}
          </div>
        </section>

        <section className="etapa">
          <h2 className="etapa__titulo rotulo"><span className="etapa__num">2</span> Entrega</h2>
          <div className="grid-2">
            {campo("cep", "CEP", { inputMode: "numeric", autoComplete: "postal-code" }, formatarCep)}
            <div />
          </div>
          {campo("rua", "Rua", { autoComplete: "address-line1" })}
          <div className="grid-2">
            {campo("numero", "Número", { inputMode: "numeric" })}
            {campo("complemento", "Complemento (opcional)", { autoComplete: "address-line2" })}
          </div>
          <div className="grid-3">
            {campo("bairro", "Bairro")}
            {campo("cidade", "Cidade", { autoComplete: "address-level2" })}
            <div className={`campo${erros.uf ? " campo--erro" : ""}`}>
              <label htmlFor="ck-uf">UF</label>
              <select id="ck-uf" value={f.uf} disabled={Boolean(pedido)} onChange={(e) => set("uf", e.target.value)} style={{ height: 52, padding: "0 10px", background: "var(--grafite-2)", border: "1px solid var(--linha)" }}>
                <option value="">—</option>
                {UFS.map((u) => <option key={u}>{u}</option>)}
              </select>
            </div>
          </div>

          <div style={{ display: "grid", gap: 8 }}>
            <span className="rotulo">Frete</span>
            {!opcoes && <p className="fraco" style={{ fontSize: 14 }}>{freteMsg || "Informe o CEP para ver as opções."}</p>}
            {opcoes?.map((o) => (
              <label key={o.id} className="opcao-frete">
                <span style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <input type="radio" name="frete" checked={freteId === o.id} disabled={Boolean(pedido)} onChange={() => setFreteId(o.id)} />
                  <span>
                    <strong style={{ display: "block" }}>{o.nome}{o.empresa && !o.teste ? ` · ${o.empresa}` : ""}</strong>
                    <span className="fraco" style={{ fontSize: 13 }}>
                      {o.prazoTexto ?? (o.prazoDias ? `${o.prazoDias} dias úteis após a postagem` : "Prazo informado na confirmação")}
                    </span>
                  </span>
                </span>
                <span style={{ display: "grid", justifyItems: "end", gap: 4 }}>
                  {o.gratis ? (
                    <span style={{ display: "grid", justifyItems: "end" }}>
                      <strong style={{ color: "var(--sucesso)" }}>Grátis</strong>
                      {o.precoOriginalCentavos ? <s className="fraco mono" style={{ fontSize: 12 }}>{brl(o.precoOriginalCentavos)}</s> : null}
                    </span>
                  ) : o.taxaPendente ? (
                    <span className="preencher">taxa a confirmar</span>
                  ) : (
                    <strong className="mono">{brl(o.precoCentavos)}</strong>
                  )}
                  {o.teste && <span className="teste">TESTE</span>}
                </span>
              </label>
            ))}
            {erros.frete && <span className="campo__erro">{erros.frete}</span>}
            {freteMsg && opcoes === null && freteMsg !== "Calculando frete…" && <p className="campo__erro">{freteMsg}</p>}
          </div>
        </section>

        <section className={`etapa${pedido ? "" : ""}`}>
          <label className="check">
            <input type="checkbox" checked={aceite} disabled={Boolean(pedido)} onChange={(e) => setAceite(e.target.checked)} />
            <span>
              Li e aceito a <Link className="link" href="/trocas-e-devolucoes" target="_blank">política de trocas</Link>, a{" "}
              <Link className="link" href="/como-funciona" target="_blank">regra das encomendas</Link> e a{" "}
              <Link className="link" href="/privacidade" target="_blank">política de privacidade</Link>.
            </span>
          </label>
          {erros.aceite && <span className="campo__erro">{erros.aceite}</span>}
          {!pedido && (
            <button className="btn btn--primario btn--bloco" disabled={enviando}>
              {enviando ? "Registrando pedido…" : "Escolher forma de pagamento"}
            </button>
          )}
          {erroGeral && !pedido && <p className="aviso aviso--erro">{erroGeral}</p>}
        </section>

        {pedido && (
          <section className="etapa" id="pagamento" style={{ marginTop: 16 }}>
            <h2 className="etapa__titulo rotulo"><span className="etapa__num">3</span> Pagamento · pedido {pedido.id}</h2>
            {erroGeral && <p className="aviso aviso--erro">{erroGeral}</p>}
            <div className="metodos-escolha" role="radiogroup" aria-label="Forma de pagamento">
              <button type="button" role="radio" aria-checked={metodo === "pix"} className="metodo-op" onClick={() => setMetodo("pix")}>
                <IconePix />
                <span className="metodo-op__txt">
                  <strong>Pix</strong>
                  <small>{descontoPix > 0 ? `${s.regras.descontoPixPct}% off nas peças · aprova na hora` : "Aprova na hora"}</small>
                </span>
                <span className="metodo-op__valor">
                  <strong className="mono">{brl(totalPix)}</strong>
                  {descontoPix > 0 && <s className="fraco mono">{brl(totalCartao)}</s>}
                </span>
              </button>
              <button type="button" role="radio" aria-checked={metodo === "cartao"} className="metodo-op" onClick={() => setMetodo("cartao")}>
                <IconeCartao />
                <span className="metodo-op__txt">
                  <strong>Cartão de crédito</strong>
                  <small>{maxParcelas > 1 ? `Em até ${maxParcelas}x` : "À vista"}</small>
                </span>
                <span className="metodo-op__valor">
                  <strong className="mono">{brl(totalCartao)}</strong>
                </span>
              </button>
            </div>
            {descontoPix > 0 && s.regras.descontoPixTeste && <span className="teste">DESCONTO PIX DE TESTE</span>}
            {metodo &&
              (pagamentoReal && publicKey ? (
                <PagamentoMP
                  key={metodo}
                  metodo={metodo}
                  publicKey={publicKey}
                  totalCentavos={metodo === "pix" ? totalPix : totalCartao}
                  email={pedido.email}
                  maxParcelas={maxParcelas}
                  enviar={(formData) => pagar({ formData })}
                />
              ) : (
                <PagamentoDemo metodo={metodo} total={total} pagar={(m) => pagar({ simular: m })} />
              ))}
            <p className="fraco" style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13 }}>
              <IconeCadeado size={16} /> Pagamento processado pelo Mercado Pago. Não guardamos dados de cartão.
            </p>
          </section>
        )}
      </form>

      <aside className="checkout__resumo" aria-label="Resumo do pedido">
        <h2 className="rotulo">Resumo do pedido</h2>
        <BarraFreteGratis subtotalCentavos={s.subtotalCentavos} />
        <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {s.itens.map((i) => {
            const p = s.catalogo[i.slug];
            if (!p) return null;
            return (
              <li key={`${i.slug}-${i.cor}-${i.tamanho}`} className="item-sacola" style={{ gridTemplateColumns: "56px 1fr auto" }}>
                <div className="item-sacola__img"><img src={p.imagem} alt="" /></div>
                <div style={{ fontSize: 14 }}>
                  <strong style={{ display: "block" }}>{p.nome}</strong>
                  <span className="fraco">{p.cores.find((c) => c.id === i.cor)?.nome} · {i.tamanho} · {i.qtd}×</span>
                  {p.tipo === "revenda" && <span className="fraco" style={{ display: "block" }}>Original sob encomenda</span>}
                </div>
                <span className="mono" style={{ fontSize: 14 }}>{brl(p.precoCentavos * i.qtd)}</span>
              </li>
            );
          })}
        </ul>
        <div className="linha-total"><span>Subtotal</span><span className="mono">{brl(s.subtotalCentavos)}</span></div>
        <div className="linha-total">
          <span>Frete</span>
          <span className="mono">{frete ? (frete.gratis ? "Grátis" : frete.taxaPendente ? "a confirmar" : brl(frete.precoCentavos)) : "—"}</span>
        </div>
        {metodo === "pix" && descontoPix > 0 && (
          <div className="linha-total linha-pix"><span>Desconto no Pix</span><span className="mono">−{brl(descontoPix)}</span></div>
        )}
        <div className="linha-total linha-total--grande">
          <span>Total{metodo ? (metodo === "pix" ? " no Pix" : " no cartão") : ""}</span>
          <span className="mono">{brl(total)}</span>
        </div>
        {!metodo && descontoPix > 0 && (
          <div className="linha-total linha-pix"><span>No Pix</span><span className="mono">{brl(totalPix)}</span></div>
        )}
        <div style={{ display: "flex", gap: 14, color: "var(--texto-3)", fontSize: 12, alignItems: "center" }}>
          <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}><IconePix size={16} /> Pix</span>
          <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}><IconeCartao size={16} /> {maxParcelas > 1 ? `Cartão em até ${maxParcelas}x` : "Cartão à vista"}</span>
        </div>
        {temTeste && <span className="teste">PEDIDO COM VALORES DE TESTE</span>}
      </aside>
    </div>
  );
}

function PagamentoDemo({ metodo, total, pagar }: { metodo: Metodo; total: number; pagar: (m: Metodo) => Promise<void> }) {
  const [ocupado, setOcupado] = useState(false);
  const ir = async () => {
    setOcupado(true);
    try {
      await pagar(metodo);
    } catch {
      setOcupado(false);
    }
  };
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <p className="aviso aviso--ouro">
        Modo demonstração: as chaves do Mercado Pago não estão configuradas. Aqui entra o Payment Brick só com {metodo === "pix" ? "o Pix" : "o cartão"}. Nada é cobrado.
      </p>
      <button type="button" className="btn btn--primario btn--bloco" disabled={ocupado} onClick={ir}>
        {metodo === "pix" ? <IconePix size={18} /> : <IconeCartao size={18} />}
        {metodo === "pix" ? `Gerar Pix (simulado) · ${brl(total)}` : `Pagar com cartão (simulado) · ${brl(total)}`}
      </button>
    </div>
  );
}
