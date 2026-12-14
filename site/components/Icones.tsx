type P = { size?: number; className?: string };
const base = (size = 22) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "square" as const,
  strokeLinejoin: "miter" as const,
  "aria-hidden": true,
});

export const IconeSacola = ({ size }: P) => (
  <svg {...base(size)}><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
);
export const IconeBusca = ({ size }: P) => (
  <svg {...base(size)}><circle cx="11" cy="11" r="6" /><path d="m20 20-4.5-4.5" /></svg>
);
export const IconeMenu = ({ size }: P) => (
  <svg {...base(size)}><path d="M4 7h16M4 12h16M4 17h10" /></svg>
);
export const IconeFechar = ({ size }: P) => (
  <svg {...base(size)}><path d="m6 6 12 12M18 6 6 18" /></svg>
);
export const IconeSeta = ({ size }: P) => (
  <svg {...base(size)}><path d="M4 12h15M14 7l5 5-5 5" /></svg>
);
export const IconePix = ({ size }: P) => (
  <svg {...base(size)}><path d="m12 3 9 9-9 9-9-9 9-9Z" /><path d="m8 12 4-4 4 4-4 4-4-4Z" /></svg>
);
export const IconeCartao = ({ size }: P) => (
  <svg {...base(size)}><rect x="3" y="6" width="18" height="12" /><path d="M3 10h18M7 15h4" /></svg>
);
export const IconeCadeado = ({ size }: P) => (
  <svg {...base(size)}><rect x="5" y="10" width="14" height="10" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
);
export const IconeTroca = ({ size }: P) => (
  <svg {...base(size)}><path d="M4 9h13l-3-3M20 15H7l3 3" /></svg>
);
export const IconeCaminhao = ({ size }: P) => (
  <svg {...base(size)}><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.5" /><circle cx="17" cy="17.5" r="1.5" /></svg>
);
export const IconeSelo = ({ size }: P) => (
  <svg {...base(size)}><path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6l-8-3Z" /><path d="m9 12 2 2 4-4" /></svg>
);
export const IconeWhats = ({ size }: P) => (
  <svg {...base(size)}><path d="M4 20l1.2-3.6A8 8 0 1 1 8 19l-4 1Z" /><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8c-1-.5-1.8-1.3-2.3-2.3l.8-1-1-2L9 9.5Z" /></svg>
);
export const IconeRegua = ({ size }: P) => (
  <svg {...base(size)}><path d="M3 15 15 3l6 6L9 21l-6-6Z" /><path d="m7 11 2 2M10 8l2 2M13 5l2 2" /></svg>
);
export const IconePlay = ({ size }: P) => (
  <svg {...base(size)}><path d="M8 5v14l11-7L8 5Z" /></svg>
);
