/** Título de seção que sobe linha a linha com a rolagem (só CSS: scroll-driven animations). */
export function TituloSecao({ children, como: Tag = "h2", className = "" }: { children: string; como?: "h1" | "h2"; className?: string }) {
  const linhas = children.split("\n");
  return (
    <Tag className={`secao__titulo display revela-linhas ${className}`}>
      <span className="revela-linhas__in">
        {linhas.map((l, i) => (
          <span key={i} className="linha">
            {l}
          </span>
        ))}
      </span>
    </Tag>
  );
}
