import Link from "next/link";
import { LinkDrop } from "./TransicaoDrop";
import { loja, waLink } from "@/lib/config";

const Preencher = ({ campo }: { campo: string }) => <span className="preencher">{campo}: dado ainda não disponível</span>;

export function Rodape() {
  const wa = waLink("Oi! Vim pelo site da Distrito015.");
  return (
    <footer className="rodape">
      <div className="container">
        <div className="rodape__topo">
          <div style={{ display: "grid", gap: 16, alignContent: "start" }}>
            <img src="/marca/logo-completo.png" alt="Distrito015" width={925} height={325} style={{ width: 200, height: "auto" }} />
            <p className="marker" style={{ fontSize: 18, transform: "rotate(-4deg)", marginTop: 6 }}>
              Mais que roupas, é um movimento.
            </p>
          </div>
          <div>
            <h3 className="rotulo">Loja</h3>
            <ul>
              <li><Link href="/loja">Todas as peças</Link></li>
              <li><Link href="/loja?linha=distrito015">Distrito015</Link></li>
              <li><Link href="/loja?linha=originais">Originais</Link></li>
              <li><LinkDrop>Drop ULTRA</LinkDrop></li>
              <li><Link href="/arquivo">Arquivo de drops</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="rotulo">Ajuda</h3>
            <ul>
              <li><Link href="/trocas-e-devolucoes">Trocas e devoluções</Link></li>
              <li><Link href="/como-funciona">Como funciona a encomenda</Link></li>
              <li><Link href="/privacidade">Privacidade</Link></li>
              {wa && <li><a href={wa} target="_blank" rel="noopener">WhatsApp</a></li>}
            </ul>
          </div>
          <div>
            <h3 className="rotulo">Contato</h3>
            <ul>
              <li>{loja.email ?? <Preencher campo="E-mail" />}</li>
              <li>
                {loja.telefone ? (wa ? <a href={wa} target="_blank" rel="noopener">{loja.telefone} · WhatsApp</a> : loja.telefone) : <Preencher campo="Telefone" />}
              </li>
              {loja.instagram && (
                <li><a href={`https://instagram.com/${loja.instagram}`} target="_blank" rel="noopener">@{loja.instagram}</a></li>
              )}
              <li>{loja.cidade} · entrega no mesmo dia na cidade</li>
            </ul>
          </div>
        </div>
        <div className="rodape__legal">
          <p>
            {loja.razaoSocial ?? <Preencher campo="Razão social" />} · {loja.documento ?? <Preencher campo="CNPJ/CPF" />} ·{" "}
            {loja.endereco ?? <Preencher campo="Endereço" />}
          </p>
          <p>{loja.avisoMarcas}</p>
          <p>© {new Date().getFullYear()} Distrito015. Pagamentos processados pelo Mercado Pago.</p>
        </div>
      </div>
    </footer>
  );
}
