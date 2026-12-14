"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { imagensDaCor, revendaEmValidacao, type Produto } from "@/lib/catalogo";
import type { OpcaoFrete } from "@/lib/tipos";
import { brl, formatarCep, soDigitos } from "@/lib/formato";
import { precoPix } from "@/lib/precos";
import { waLinkPublico } from "@/lib/publico";
import { useSacola } from "./Sacola";
import { Galeria, type Midia } from "./Galeria";
import { IconeFechar, IconeRegua, IconeWhats } from "./Icones";

type Props = {
  p: Produto;
  demo: boolean;
  parcelasSemJuros: number | null;
  descontoPixPct: number | null;
  descontoPixTeste: boolean;
};

export function ProdutoDetalhe({ p, demo, parcelasSemJuros, descontoPixPct, descontoPixTeste }: Props) {
  const sacola = useSacola();
  const fotoRef = useRef<HTMLDivElement>(null);
  const [cor, setCor] = useState(p.corPrincipal);
  const corNome = p.cores.find((c) => c.id === cor)?.nome ?? "";
  const midias = useMemo<Midia[]>(() => {
    const itens: Midia[] = imagensDaCor(p, cor);
    if (p.video?.cor === cor) {
      itens.push({
        src: p.video.src,
        poster: p.video.poster,
        alt: `${p.nome} · vídeo · ${corNome}`,
        legenda: `Vídeo · ${corNome}`,
        tipo: "video",
      });
    }
    return itens;
  }, [p, cor, corNome]);
  const [atual, setAtual] = useState(0);
  const [tamanho, setTamanho] = useState<string | null>(null);
  const [faltaTamanho, setFaltaTamanho] = useState(false);
  const [guia, setGuia] = useState(false);
  const [adicionado, setAdicionado] = useState(false);
  const esgotado = Boolean(tamanho && p.tamanhosEsgotados?.includes(tamanho));
  const revendaPendente = revendaEmValidacao(p);
  const vendaPendente = p.precoTeste && !demo;
  const wa = waLinkPublico(`Oi! Dúvida sobre a ${p.nome} (${corNome}${tamanho ? `, ${tamanho}` : ""}).`);

  // Tabela de medidas: o botão "voltar" fecha o modal em vez de sair da página.
  useEffect(() => {
    if (!guia) return;
    history.pushState({ guia: true }, "");
    const voltar = () => setGuia(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && history.back();
    window.addEventListener("popstate", voltar);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("popstate", voltar);
      window.removeEventListener("keydown", esc);
    };
  }, [guia]);

  function adicionar() {
    if (vendaPendente) return;
    if (!tamanho) {
      setFaltaTamanho(true);
      document.getElementById("tamanhos")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (esgotado) return;
    // A foto que voa é a principal; se ela for o vídeo, usa a miniatura da primeira foto.
    const origem = fotoRef.current?.querySelector("img") ? fotoRef.current : document.querySelector<HTMLElement>(".galeria__mini img");
    sacola.adicionar({ slug: p.slug, cor, tamanho, qtd: 1 }, origem);
    setAdicionado(true);
    setTimeout(() => setAdicionado(false), 1800);
  }

  return (
    <div className="pdp">
      <Galeria midias={midias} atual={atual} setAtual={setAtual} fotoRef={fotoRef} />

      <div className="pdp__info">
        <div style={{ display: "grid", gap: 12 }}>
          <div className="pdp__marca rotulo">
            <span>{p.linha ? `${p.marca} · ${p.linha}` : p.marca}</span>
            {p.tipo === "revenda" && (
              <span className="tag-original" style={{ position: "static" }}>{revendaPendente ? "PRÉVIA" : "ORIGINAL"}</span>
            )}
            {p.selo && <span className="selo" style={{ position: "static" }}>{p.selo}</span>}
          </div>
          <h1 className="display pdp__nome">{p.nome}</h1>
          <p className="muted">{p.resumo}</p>
        </div>

        {vendaPendente ? (
          <p className="muted">Preço a confirmar</p>
        ) : (
          <div className="pdp__preco">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <strong className="mono">{brl(p.precoCentavos)}</strong>
              {p.precoTeste && <span className="teste">PREÇO DE TESTE</span>}
            </div>
            {descontoPixPct ? (
              <span className="pdp__pix">
                <strong className="mono">{brl(precoPix(p.precoCentavos, descontoPixPct))}</strong> no Pix · {descontoPixPct}% off
                {descontoPixTeste && demo && <span className="teste" style={{ marginLeft: 8 }}>DESCONTO DE TESTE</span>}
              </span>
            ) : null}
            <span className="fraco" style={{ fontSize: 14 }}>
              {parcelasSemJuros && parcelasSemJuros > 1
                ? `Ou até ${parcelasSemJuros}x de ${brl(Math.ceil(p.precoCentavos / parcelasSemJuros))} sem juros no cartão`
                : "Ou no cartão, à vista"}
            </span>
          </div>
        )}

        {revendaPendente ? (
          <div className="encomenda">
            <strong>Modelo em validação</strong>
            <span>Imagens de referência. O código oficial da peça e o prazo de postagem estão pendentes.</span>
          </div>
        ) : p.tipo === "revenda" && (
          <div className="encomenda">
            <strong>Original {p.marca} · sob encomenda</strong>
            <span>Compramos a peça em loja oficial depois que o seu pagamento é aprovado e enviamos para você.</span>
            <span>
              Postagem:{" "}
              {p.prazoDiasUteis ? `em até ${p.prazoDiasUteis} dias úteis após o pagamento` : <span className="preencher">prazo a confirmar</span>}
            </span>
            <span className="fraco">Ref. oficial: {p.refOficial}</span>
          </div>
        )}

        <div>
          <div className="opcao__topo">
            <span className="rotulo">Cor</span>
            <span className="muted" style={{ fontSize: 14 }}>{corNome}</span>
          </div>
          <div className="cores" role="group" aria-label="Cor">
            {p.cores.map((c) => (
              <button
                key={c.id}
                className="cor"
                style={{ background: c.hex }}
                aria-pressed={c.id === cor}
                aria-label={c.nome}
                title={c.nome}
                onClick={() => {
                  setCor(c.id);
                  setAtual(0);
                }}
              />
            ))}
          </div>
        </div>

        <div id="tamanhos">
          <div className="opcao__topo">
            <span className="rotulo">Tamanho</span>
            <button className="link" style={{ display: "inline-flex", gap: 6, alignItems: "center", fontSize: 14 }} onClick={() => setGuia(true)}>
              <IconeRegua size={16} /> Tabela de medidas
            </button>
          </div>
          <div className="tamanhos" role="group" aria-label="Tamanho">
            {p.tamanhos.map((t) => {
              const sem = p.tamanhosEsgotados?.includes(t);
              return (
                <button
                  key={t}
                  className={`tamanho${sem ? " tamanho--esgotado" : ""}`}
                  aria-pressed={tamanho === t}
                  aria-label={sem ? `${t}, esgotado: avise-me quando voltar` : t}
                  onClick={() => {
                    setTamanho(t);
                    setFaltaTamanho(false);
                  }}
                >
                  {t}
                </button>
              );
            })}
          </div>
          {faltaTamanho && <p className="campo__erro" style={{ marginTop: 8 }}>Escolha o tamanho.</p>}
          {p.gradeProvisoria && <p className="fraco" style={{ fontSize: 12, marginTop: 8 }}>Grade {demo ? "de teste" : "a confirmar"}.</p>}
        </div>

        <div style={{ display: "grid", gap: 10 }}>
          {vendaPendente ? (
            <button className="btn btn--secundario btn--bloco" disabled>Compra indisponível</button>
          ) : esgotado && tamanho ? (
            <AviseMe slug={p.slug} cor={cor} corNome={corNome} tamanho={tamanho} />
          ) : (
            <button className={`btn btn--primario btn--bloco${adicionado ? " btn--feito" : ""}`} onClick={adicionar}>
              {adicionado ? "Adicionado ✓" : "Adicionar à sacola"}
            </button>
          )}
          {wa && (
            <a href={wa} target="_blank" rel="noopener" className="btn btn--secundario btn--bloco">
              <IconeWhats size={18} /> Dúvida no tamanho? Chama no WhatsApp
            </a>
          )}
        </div>

        {!vendaPendente && <FreteCalc slug={p.slug} cor={cor} tamanho={tamanho ?? p.tamanhos[0]} />}

        <div className="acordeao">
          <details open>
            <summary className="rotulo">{revendaPendente ? "Detalhes da referência" : "Detalhes"}</summary>
            <div className="acordeao__corpo">
              <ul>
                {p.detalhes.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </div>
          </details>
          <details>
            <summary className="rotulo">Composição e cuidados</summary>
            <div className="acordeao__corpo">
              {p.composicao ?? <span className="muted">Composição, gramatura e cuidados a confirmar na ficha da peça.</span>}
            </div>
          </details>
          {p.tipo === "revenda" && !revendaPendente && (
            <details>
              <summary className="rotulo">Como funciona a encomenda</summary>
              <div className="acordeao__corpo">
                <p>1. Você paga no site (Pix ou cartão).</p>
                <p>2. Com o pagamento aprovado, compramos a peça original em loja oficial.</p>
                <p>3. A peça chega até nós, conferimos e postamos. Você recebe o rastreio por e-mail.</p>
                <p>
                  Se a loja oficial não tiver mais o seu tamanho, avisamos e devolvemos 100% do valor. <Link className="link" href="/como-funciona">Saiba mais</Link>
                </p>
              </div>
            </details>
          )}
          <details>
            <summary className="rotulo">Trocas e devoluções</summary>
            <div className="acordeao__corpo">
              <p>Você pode desistir da compra em até 7 dias após receber, sem precisar justificar.</p>
              <Link className="link" href="/trocas-e-devolucoes">Ver política completa</Link>
            </div>
          </details>
        </div>

        {demo && p.pendencias && p.pendencias.length > 0 && (
          <div className="pendencias">
            <strong>PENDÊNCIAS DESTE PRODUTO (VISÍVEL SÓ NO MODO DEMO)</strong>
            <ul>
              {p.pendencias.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {guia && <GuiaMedidas p={p} wa={wa} fechar={() => history.back()} />}
    </div>
  );
}

function GuiaMedidas({ p, wa, fechar }: { p: Produto; wa: string | null; fechar: () => void }) {
  const cm = (v: number | null | undefined) => (v == null ? "—" : `${v} cm`);
  return (
    <>
      <div className="veu" onClick={fechar} />
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="guia-titulo">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 id="guia-titulo" className="rotulo" style={{ fontSize: 14 }}>Tabela de medidas — {p.nome}</h2>
          <button className="icone-btn" onClick={fechar} aria-label="Fechar">
            <IconeFechar />
          </button>
        </div>
        {p.medidas ? (
          <>
            <p className="muted" style={{ fontSize: 14, marginBottom: 16 }}>Medidas da peça em centímetros, sobre uma superfície plana.</p>
            <table className="tabela">
              <thead>
                <tr>
                  <th>Tamanho</th>
                  <th>Largura</th>
                  <th>Comprimento</th>
                  <th>Manga</th>
                </tr>
              </thead>
              <tbody>
                {p.tamanhos.map((t) => (
                  <tr key={t}>
                    <td><strong>{t}</strong></td>
                    <td>{cm(p.medidas?.[t]?.largura)}</td>
                    <td>{cm(p.medidas?.[t]?.comprimento)}</td>
                    <td>{cm(p.medidas?.[t]?.manga)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : (
          <p className="aviso aviso--ouro">Medidas desta peça a confirmar com a marca.</p>
        )}
        <div style={{ display: "grid", gap: 8, marginTop: 20, fontSize: 14, color: "var(--texto-2)" }}>
          <strong className="rotulo" style={{ color: "var(--texto)" }}>Como medir</strong>
          <p><strong>Largura:</strong> de axila a axila, na frente da peça.</p>
          <p><strong>Comprimento:</strong> do ponto mais alto do ombro, junto à gola, até a barra.</p>
          <p><strong>Manga:</strong> da costura do ombro até a barra da manga.</p>
          <p className="aviso">Para comparar o caimento, meça uma camiseta sua que vista bem.</p>
          {wa && (
            <a className="link" href={wa} target="_blank" rel="noopener">
              Ainda em dúvida? Fala com a gente no WhatsApp
            </a>
          )}
        </div>
      </div>
    </>
  );
}

function FreteCalc({ slug, cor, tamanho }: { slug: string; cor: string; tamanho: string }) {
  const [cep, setCep] = useState("");
  const [opcoes, setOpcoes] = useState<OpcaoFrete[] | null>(null);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function calcular(e: React.FormEvent) {
    e.preventDefault();
    if (soDigitos(cep).length !== 8) return setErro("CEP com 8 dígitos.");
    setCarregando(true);
    setErro("");
    const r = await fetch("/api/frete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cep, itens: [{ slug, cor, tamanho, qtd: 1 }] }),
    }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    setCarregando(false);
    if (r?.ok) setOpcoes(d.opcoes);
    else setErro(d.erro ?? "Sem conexão.");
  }

  return (
    <form onSubmit={calcular} style={{ display: "grid", gap: 10 }}>
      <span className="rotulo">Calcular frete</span>
      <div style={{ display: "flex", gap: 8 }}>
        <div className="campo" style={{ flex: 1 }}>
          <label className="sr-only" htmlFor="cep-pdp">CEP</label>
          <input id="cep-pdp" inputMode="numeric" autoComplete="postal-code" placeholder="00000-000" value={cep} onChange={(e) => setCep(formatarCep(e.target.value))} />
        </div>
        <button className="btn btn--secundario" disabled={carregando}>{carregando ? "…" : "OK"}</button>
      </div>
      {erro && <p className="campo__erro">{erro}</p>}
      {opcoes && (
        <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 6, fontSize: 14 }}>
          {opcoes.map((o) => (
            <li key={o.id} style={{ display: "flex", justifyContent: "space-between", gap: 12, color: "var(--texto-2)" }}>
              <span>
                {o.nome}
                {o.empresa && !o.teste ? ` · ${o.empresa}` : ""}
                {o.prazoTexto ? ` · ${o.prazoTexto}` : o.prazoDias ? ` · ${o.prazoDias} dias úteis` : ""}
                {o.teste && <span className="teste" style={{ marginLeft: 8 }}>TESTE</span>}
              </span>
              {o.taxaPendente ? (
                <span className="preencher">taxa a confirmar</span>
              ) : (
                <strong className="mono" style={{ color: "var(--texto)" }}>{o.precoCentavos === 0 ? "R$ 0,00" : brl(o.precoCentavos)}</strong>
              )}
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}

/** Tamanho esgotado: um campo só, aceita e-mail ou WhatsApp. Vira lista de demanda por tamanho no painel. */
function AviseMe({ slug, cor, corNome, tamanho }: { slug: string; cor: string; corNome: string; tamanho: string }) {
  const [contato, setContato] = useState("");
  const [estado, setEstado] = useState<"livre" | "enviando" | "ok" | "erro">("livre");
  const [msg, setMsg] = useState("");
  useEffect(() => setEstado("livre"), [cor, tamanho]);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEstado("enviando");
    const r = await fetch("/api/avise-me", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, cor, tamanho, contato }),
    }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    if (r?.ok) setEstado("ok");
    else {
      setEstado("erro");
      setMsg(d.erro ?? "Sem conexão. Tenta de novo.");
    }
  }

  if (estado === "ok")
    return (
      <p className="aviso aviso--ok">
        Fechado. Quando o {tamanho} em {corNome.toLowerCase()} voltar, você fica sabendo primeiro.
      </p>
    );

  return (
    <form className="avise-me" onSubmit={enviar}>
      <p>
        <strong>{tamanho} esgotado em {corNome.toLowerCase()}.</strong> Deixa seu contato que a gente avisa quando voltar.
      </p>
      <div style={{ display: "flex", gap: 8 }}>
        <div className="campo" style={{ flex: 1 }}>
          <label className="sr-only" htmlFor="avise-contato">E-mail ou WhatsApp</label>
          <input id="avise-contato" required placeholder="E-mail ou WhatsApp com DDD" value={contato} onChange={(e) => setContato(e.target.value)} autoComplete="email" />
        </div>
        <button className="btn btn--primario" disabled={estado === "enviando"}>{estado === "enviando" ? "…" : "Me avisa"}</button>
      </div>
      {estado === "erro" && <p className="campo__erro">{msg}</p>}
    </form>
  );
}
