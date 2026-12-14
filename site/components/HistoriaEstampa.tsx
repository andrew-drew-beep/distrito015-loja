import type { Historia } from "@/lib/catalogo";

/** "A estampa": close da arte + o que está nela. Autor e significado vêm da marca (pendentes até lá). */
export function HistoriaEstampa({ h, demo }: { h: Historia; demo: boolean }) {
  const pendente = (campo: string) => (demo ? <span className="preencher">{campo}: dado ainda não disponível</span> : null);
  return (
    <section className="historia" aria-labelledby="historia-titulo">
      <div className="container historia__in">
        <div className="historia__img revela-img">
          <img src={h.imagem} alt={`Detalhe da arte da ${h.titulo}`} loading="lazy" />
        </div>
        <div className="historia__texto">
          <span className="rotulo" style={{ color: "var(--ouro-coroa)" }}>A estampa</span>
          <h2 id="historia-titulo" className="display revela-linhas">
            <span className="revela-linhas__in">
              <span className="linha">{h.titulo}</span>
            </span>
          </h2>
          <ul className="historia__lista revela">
            {h.elementos.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
          {h.frase && (
            <blockquote className="historia__frase revela">
              <p>“{h.frase}”</p>
              <cite className="rotulo">Impresso nas costas</cite>
            </blockquote>
          )}
          <dl className="historia__ficha revela">
            {(h.autor || demo) && (
              <div>
                <dt className="rotulo">Arte</dt>
                <dd>{h.autor ?? pendente("Quem desenhou")}</dd>
              </div>
            )}
            {(h.significado || demo) && (
              <div>
                <dt className="rotulo">O que ela diz</dt>
                <dd>{h.significado ?? pendente("Significado, escrito pela marca")}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </section>
  );
}
