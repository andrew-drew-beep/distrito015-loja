"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Produto } from "@/lib/catalogo";
import type { OpcaoFrete } from "@/lib/tipos";
import { brl, formatarCep, soDigitos } from "@/lib/formato";
import { waLinkPublico } from "@/lib/publico";
import { useSacola } from "./Sacola";
import { IconeFechar, IconePlay, IconeRegua, IconeWhats } from "./Icones";

type Props = { p: Produto; demo: boolean; parcelasSemJuros: number | null };

export function ProdutoDetalhe({ p, demo, parcelasSemJuros }: Props) {
  const sacola = useSacola();
  const midias = [...p.imagens.map((i) => ({ ...i, video: false })), ...(p.video ? [{ src: p.video, alt: `${p.nome} em vídeo`, tipo: "video", video: true }] : [])];
  const [atual, setAtual] = useState(0);
  const [cor, setCor] = useState(p.cores[0]?.id ?? "");
  const [tamanho, setTamanho] = useState<string | null>(null);
  const [faltaTamanho, setFaltaTamanho] = useState(false);
  const [guia, setGuia] = useState(false);
  const corNome = p.cores.find((c) => c.id === cor)?.nome ?? "";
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
    if (!tamanho) {
      setFaltaTamanho(true);
      document.getElementById("tamanhos")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    sacola.adicionar({ slug: p.slug, cor, tamanho, qtd: 1 });
  }

  const m = midias[atual];

  return (
    <div className="pdp">
      <div className="galeria">
        <div className="galeria__miniaturas" role="tablist" aria-label="Imagens">
          {midias.map((x, i) => (
            <button
              key={x.src}
              className={`galeria__mini${x.video ? " galeria__mini--video" : ""}`}
              aria-current={i === atual}
              onClick={() => setAtual(i)}
              aria-label={x.alt}
            >
              {x.video ? (
                <span style={{ display: "grid", justifyItems: "center", gap: 4 }}>
                  <IconePlay size={18} />
                  VÍDEO
                </span>
              ) : (
                <img src={x.src} alt="" loading="lazy" />
              )}
            </button>
          ))}
        </div>
        <div className="galeria__principal">
          {m.video ? (
            <video src={m.src} autoPlay muted loop playsInline controls aria-label={m.alt} />
          ) : (
            <img src={m.src} alt={m.alt} className={m.tipo === "frente" || m.tipo === "costas" ? "limpa" : ""} />
          )}
        </div>
      </div>

      <div className="pdp__info">
        <div style={{ display: "grid", gap: 12 }}>
          <div className="pdp__marca rotulo">
            <span>{p.linha ? `${p.marca} · ${p.linha}` : p.marca}</span>
            {p.tipo === "revenda" && <span className="tag-original" style={{ position: "static" }}>ORIGINAL</span>}
            {p.selo && <span className="selo" style={{ position: "static" }}>{p.selo}</span>}
          </div>
          <h1 className="display pdp__nome">{p.nome}</h1>
          <p className="muted">{p.resumo}</p>
        </div>

        <div className="pdp__preco">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <strong className="mono">{brl(p.precoCentavos)}</strong>
            {p.precoTeste && <span className="teste">PREÇO DE TESTE</span>}
          </div>
          <span className="fraco" style={{ fontSize: 14 }}>
            Pix ou cartão
            {parcelasSemJuros && parcelasSemJuros > 1
              ? ` · até ${parcelasSemJuros}x de ${brl(Math.ceil(p.precoCentavos / parcelasSemJuros))} sem juros`
              : " · parcelamento no checkout"}
          </span>
        </div>

        {p.tipo === "revenda" && (
          <div className="encomenda">
            <strong>Original {p.marca} · sob encomenda</strong>
            <span>Compramos a peça em loja oficial depois que o seu pagamento é aprovado e enviamos para você.</span>
            <span>
              Postagem:{" "}
              {p.prazoDiasUteis ? `em até ${p.prazoDiasUteis} dias úteis após o pagamento` : <span className="preencher">prazo a confirmar</span>}
            </span>
            {p.refOficial ? (
              <span className="fraco">Ref. oficial: {p.refOficial}</span>
            ) : (
              demo && <span className="fraco">Ref. oficial: pendente</span>
            )}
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
                  const idx = midias.findIndex((x) => x.tipo === "cores");
                  if (idx >= 0) setAtual(idx);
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
              const esgotado = p.tamanhosEsgotados?.includes(t);
              return (
                <button
                  key={t}
                  className={`tamanho${esgotado ? " tamanho--esgotado" : ""}`}
                  aria-pressed={tamanho === t}
                  disabled={esgotado}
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
          {p.gradeProvisoria && demo && <p className="fraco" style={{ fontSize: 12, marginTop: 8 }}>Grade provisória — confirmar com a marca.</p>}
        </div>

        <div style={{ display: "grid", gap: 10 }}>
          <button className="btn btn--primario btn--bloco" onClick={adicionar}>
            Adicionar à sacola
          </button>
          {wa && (
            <a href={wa} target="_blank" rel="noopener" className="btn btn--secundario btn--bloco">
              <IconeWhats size={18} /> Dúvida no tamanho? Chama no WhatsApp
            </a>
          )}
        </div>

        <FreteCalc slug={p.slug} cor={cor} tamanho={tamanho ?? p.tamanhos[0]} />

        <div className="acordeao">
          <details open>
            <summary className="rotulo">Detalhes</summary>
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
              {p.composicao ?? <span className="preencher">Composição: dado ainda não disponível</span>}
            </div>
          </details>
          {p.tipo === "revenda" && (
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
        <p className="muted" style={{ fontSize: 14, marginBottom: 16 }}>Medidas da peça, em centímetros, com ela esticada sobre uma superfície plana.</p>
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
        {!p.medidas && <p className="aviso aviso--ouro" style={{ marginTop: 16 }}>Medidas em preenchimento pela marca.</p>}
        <div style={{ display: "grid", gap: 8, marginTop: 20, fontSize: 14, color: "var(--texto-2)" }}>
          <strong className="rotulo" style={{ color: "var(--texto)" }}>Como medir</strong>
          <p><strong>Largura:</strong> de axila a axila, na frente da peça.</p>
          <p><strong>Comprimento:</strong> do ponto mais alto do ombro, junto à gola, até a barra.</p>
          <p><strong>Manga:</strong> da costura do ombro até a barra da manga.</p>
          <p>Dica: meça uma camiseta sua que veste bem e compare com a tabela.</p>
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
                {o.prazoDias ? ` · ${o.prazoDias} dias úteis` : ""}
                {o.teste && <span className="teste" style={{ marginLeft: 8 }}>TESTE</span>}
              </span>
              <strong className="mono" style={{ color: "var(--texto)" }}>{o.precoCentavos === 0 ? "R$ 0,00" : brl(o.precoCentavos)}</strong>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
