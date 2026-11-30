/**
 * lib/util-votos.ts — votos do "Este conteúdo foi útil?" (Blog Discover). SÓ servidor.
 *
 * Grava só a CONTAGEM por artigo (sim, não e a data do último voto), em
 * dados/util-votos.json. Nenhum dado pessoal: não há nome, e-mail nem IP
 * guardado — por isso o voto não passa por /api/submissao, que exige contato.
 * O site evita voto repetido no próprio navegador (localStorage); aqui o
 * limite é por IP e por hora, só em memória (lib/limite-submissao.ts).
 */
import fs from "fs";
import path from "path";
import { getContentDir, lerArquivo, parseMd } from "@/lib/fs";
import { lerDados, salvarDados } from "@/lib/dados";

interface Contagem { sim: number; nao: number; ultimo: string }
type Arquivo = Record<string, Contagem>;

export interface UtilArtigo {
  artigo: string;
  titulo: string;
  sim: number;
  nao: number;
  total: number;
  /** % de "sim" (0-100), arredondado. */
  util: number;
  ultimo: string;
}

const ARQUIVO = "util-votos.json";
const caminhoPost = (slug: string) => path.join(getContentDir(), "posts", `${slug}.md`);

export function artigoExiste(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && fs.existsSync(caminhoPost(slug));
}

/** Soma um voto. Leitura → alteração → gravação sem await no meio (atômico no processo). */
export function registrarVoto(artigo: string, voto: "sim" | "nao"): void {
  const dados = lerDados<Arquivo>(ARQUIVO, {});
  const atual = dados[artigo] ?? { sim: 0, nao: 0, ultimo: "" };
  atual[voto] += 1;
  atual.ultimo = new Date().toISOString();
  dados[artigo] = atual;
  salvarDados(ARQUIVO, dados);
}

export function listarVotos(): UtilArtigo[] {
  const dados = lerDados<Arquivo>(ARQUIVO, {});
  return Object.entries(dados)
    .map(([artigo, c]) => {
      const raw = lerArquivo(caminhoPost(artigo));
      const total = c.sim + c.nao;
      return {
        artigo,
        titulo: raw ? String(parseMd(raw).frontmatter.titulo ?? artigo) : `${artigo} (artigo removido)`,
        sim: c.sim,
        nao: c.nao,
        total,
        util: total ? Math.round((c.sim / total) * 100) : 0,
        ultimo: c.ultimo,
      };
    })
    .sort((a, b) => b.total - a.total);
}
