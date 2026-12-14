import Link from "next/link";
import { IconeSeta } from "@/components/Icones";
import styles from "./HeroGangster.module.css";

/* Abertura em vídeo: só na primeira visita, uma vez.
   O vídeo termina exatamente na foto do hero; ao acabar, some e a foto fica no lugar.
   As duas partes rodam direto no HTML (antes do React), para não piscar a foto antes do vídeo.

   A) Antes da foto ser desenhada: decide se toca e marca <html class="hero-video">.
      Não toca se: já viu, pediu menos movimento, modo economia de dados / 2G, ou aba em segundo plano. */
const DECIDE = `(function(){try{
var d=document.documentElement;
if(localStorage.getItem("d015-hero-abertura"))return;
if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var c=navigator.connection;if(c&&(c.saveData||/2g$/.test(c.effectiveType||"")))return;
if(document.visibilityState==="hidden")return;
d.classList.add("hero-video");
}catch(e){}})();`;

/* B) Logo depois do <video>: dá o play.
   - Se não começar em 2,5 s (rede lenta, autoplay bloqueado), desiste e mostra o hero normal.
   - Marca como visto quando começa a tocar (recarregar não repete).
   - O texto entra no último segundo; no fim o vídeo some sobre a foto idêntica. */
const TOCA = `(function(){
var d=document.documentElement;if(!d.classList.contains("hero-video"))return;
var v=document.getElementById("hero-abertura");if(!v){d.classList.remove("hero-video");return}
var comecou=false,acabou=false;
function desiste(){if(comecou)return;acabou=true;clearTimeout(t1);d.classList.remove("hero-video");try{v.pause()}catch(e){}}
function texto(){d.classList.add("hero-video-texto")}
function fim(){if(acabou)return;acabou=true;clearTimeout(t2);texto();d.classList.add("hero-video-fim")}
var t1=setTimeout(desiste,2500),t2;
v.addEventListener("playing",function(){if(comecou)return;comecou=true;clearTimeout(t1);
  try{localStorage.setItem("d015-hero-abertura",String(Date.now()))}catch(e){}
  t2=setTimeout(fim,9000)});
v.addEventListener("timeupdate",function(){if(v.duration&&v.currentTime>=v.duration-1.05)texto()});
v.addEventListener("ended",fim);
// <source> que não serve para a tela também dispara "error"; só conta quando nenhuma fonte serviu.
v.addEventListener("error",function(){setTimeout(function(){if(v.error||v.networkState===3){comecou?fim():desiste()}},0)},true);
v.muted=true;
try{var p=v.play();if(p&&p.catch)p.catch(desiste)}catch(e){desiste()}
})();`;

export function HeroGangster({ href }: { href: string }) {
  return (
    <section className={styles.hero} aria-labelledby="hero-gangster-titulo">
      <script dangerouslySetInnerHTML={{ __html: DECIDE }} />
      <div className={styles.imagem}>
        <picture>
          <source media="(max-width: 760px)" srcSet="/cenas/hero-gangster-mobile.webp" width={860} height={941} />
          <img
            src="/cenas/hero-gangster.webp"
            width={1672}
            height={941}
            alt="Imagem conceitual da camiseta Gangster preta, vista de costas"
            fetchPriority="high"
            decoding="async"
          />
        </picture>
        <video
          id="hero-abertura"
          className={styles.video}
          width={860}
          height={940}
          muted
          playsInline
          preload="none"
          disablePictureInPicture
          disableRemotePlayback
          aria-hidden="true"
          tabIndex={-1}
        >
          <source src="/cenas/hero-abertura-mobile.mp4" type="video/mp4" media="(max-width: 760px)" />
          <source src="/cenas/hero-abertura.mp4" type="video/mp4" />
        </video>
        <script dangerouslySetInnerHTML={{ __html: TOCA }} />
      </div>
      <div className={`container ${styles.conteudo}`}>
        <p className="rotulo">Linha ULTRA</p>
        <h1 id="hero-gangster-titulo" className={`display ${styles.titulo}`}>
          <span className={styles.linha}>
            <span>Da rua,</span>
          </span>
          <span className={styles.linha}>
            <span>pra rua.</span>
          </span>
        </h1>
        <Link href={href} className="btn btn--primario">
          Ver a Gangster <IconeSeta size={16} />
        </Link>
      </div>
    </section>
  );
}
