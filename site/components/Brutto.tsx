// Brutto, o gnomo da marca, como guia: aparece onde a pessoa precisa de uma dica ou de um empurrão.
export function Brutto({
  fala,
  tamanho = 64,
  lado = "esquerda",
  className,
}: {
  fala: React.ReactNode;
  tamanho?: number;
  lado?: "esquerda" | "direita";
  className?: string;
}) {
  return (
    <div className={`brutto brutto--${lado}${className ? ` ${className}` : ""}`}>
      <img src="/cenas/brutto-avatar.webp" alt="Brutto, o gnomo da Distrito015" width={tamanho} height={tamanho} className="brutto__avatar" />
      <p className="brutto__fala">{fala}</p>
    </div>
  );
}
