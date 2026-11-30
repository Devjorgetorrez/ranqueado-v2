/**
 * lib/produtos.ts — produtos do Blog FDF (layout Veredito, Ranqueado). SÓ servidor.
 *
 * Um arquivo por produto em content/produtos/<slug>.md. O mesmo produto
 * aparece no bloco do ranking, na página de review /<slug> e nos
 * comparativos A vs B — mudar o preço aqui muda nos três lugares.
 *
 * Gravação: só as chaves conhecidas abaixo, uma linha por chave (listas e
 * objetos em JSON, igual ao resto do painel). Campo esvaziado SAI do
 * arquivo. O corpo do arquivo é a descrição do produto (markdown, 3 a 4
 * parágrafos).
 *
 * Lixeira: $LINKFLOW_DIR/dados/lixeira/produtos/ (fora de content/, o site
 * não lê). Produto citado num ranking não vai para a lixeira: primeiro sai
 * do ranking.
 */
import fs from "fs";
import path from "path";
import {
  atualizarFrontmatter, getContentDir, getLinkflowDir, lerArquivo, listarArquivos, parseMd,
  removerChavesFrontmatter, stringifyMd,
} from "@/lib/fs";
import { slugDoTitulo } from "@/lib/posts-regras";
import { hojeISOBrasil } from "@/lib/data-br";

export interface Criterio { nome: string; nota: number; texto: string }
export interface Oferta { loja: string; preco: string; link: string }
export interface ItemFicha { rotulo: string; valor: string }

export interface ProdutoApi {
  slug: string;
  nome: string;
  marca: string;
  categoria: string;
  imagem: string;
  imagemAlt: string;
  nota: number;
  criterios: Criterio[];
  preco: string;
  loja: string;
  linkAfiliado: string;
  ofertas: Oferta[];
  resumo: string;
  melhorPara: string;
  destaques: string[];
  pros: string[];
  contras: string[];
  ficha: ItemFicha[];
  review: boolean;
  titulo: string;
  seoTitle: string;
  metaDescription: string;
  status: string;
  autor: string;
  publicadoEm: string;
  atualizadoEm: string;
  descricao: string;
  /** Rankings (posts) que citam o produto. */
  rankings: { slug: string; titulo: string }[];
}

export function dirProdutos(): string {
  return path.join(getContentDir(), "produtos");
}
export function caminhoProduto(slug: string): string {
  return path.join(dirProdutos(), `${slug}.md`);
}
function dirLixeira(): string {
  return path.join(getLinkflowDir(), "dados", "lixeira", "produtos");
}

const txt = (v: unknown) => (v === undefined || v === null ? "" : String(v));
const lista = (v: unknown) => (Array.isArray(v) ? v.map((x) => txt(x)).filter((x) => x.trim()) : []);
const objetos = (v: unknown) => (Array.isArray(v) ? v.filter((x) => x && typeof x === "object") as Record<string, unknown>[] : []);

/** Posts (rankings) que citam o produto em `produtos:`. */
export function rankingsQueCitam(slug: string): { slug: string; titulo: string }[] {
  const dir = path.join(getContentDir(), "posts");
  const saida: { slug: string; titulo: string }[] = [];
  for (const arq of listarArquivos(dir)) {
    const raw = lerArquivo(path.join(dir, arq));
    if (!raw) continue;
    const fm = parseMd(raw).frontmatter;
    if (objetos(fm.produtos).some((r) => txt(r.produto) === slug)) {
      saida.push({ slug: arq.replace(/\.md$/, ""), titulo: txt(fm.titulo) });
    }
  }
  return saida;
}

export function produtoParaApi(slug: string, raw: string, comRankings = true): ProdutoApi {
  const { frontmatter: fm, content } = parseMd(raw);
  return {
    slug,
    nome: txt(fm.nome),
    marca: txt(fm.marca),
    categoria: txt(fm.categoria),
    imagem: txt(fm.imagem),
    imagemAlt: txt(fm.imagemAlt),
    nota: Number(fm.nota ?? 0) || 0,
    criterios: objetos(fm.criterios).map((c) => ({ nome: txt(c.nome), nota: Number(c.nota ?? 0) || 0, texto: txt(c.texto) })),
    preco: txt(fm.preco),
    loja: txt(fm.loja),
    linkAfiliado: txt(fm.linkAfiliado),
    ofertas: objetos(fm.ofertas).map((o) => ({ loja: txt(o.loja), preco: txt(o.preco), link: txt(o.link) })),
    resumo: txt(fm.resumo),
    melhorPara: txt(fm.melhorPara),
    destaques: lista(fm.destaques),
    pros: lista(fm.pros),
    contras: lista(fm.contras),
    ficha: objetos(fm.ficha).map((f) => ({ rotulo: txt(f.rotulo), valor: txt(f.valor) })),
    review: fm.review !== false,
    titulo: txt(fm.titulo),
    seoTitle: txt(fm.seoTitle),
    metaDescription: txt(fm.metaDescription),
    status: txt(fm.status) || "publicado",
    autor: txt(fm.autor),
    publicadoEm: txt(fm.publicadoEm),
    atualizadoEm: txt(fm.atualizadoEm),
    descricao: content,
    rankings: comRankings ? rankingsQueCitam(slug) : [],
  };
}

export function listarProdutos(): ProdutoApi[] {
  const dir = dirProdutos();
  const todos = listarArquivos(dir).map((arq) => {
    const slug = arq.replace(/\.md$/, "");
    return produtoParaApi(slug, lerArquivo(path.join(dir, arq)) ?? "", false);
  });
  // Uso nos rankings numa leitura só dos posts
  const usos = new Map<string, { slug: string; titulo: string }[]>();
  const dirPosts = path.join(getContentDir(), "posts");
  for (const arq of listarArquivos(dirPosts)) {
    const fm = parseMd(lerArquivo(path.join(dirPosts, arq)) ?? "").frontmatter;
    for (const r of objetos(fm.produtos)) {
      const s = txt(r.produto);
      usos.set(s, [...(usos.get(s) ?? []), { slug: arq.replace(/\.md$/, ""), titulo: txt(fm.titulo) }]);
    }
  }
  return todos.map((p) => ({ ...p, rankings: usos.get(p.slug) ?? [] })).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}

const ehUrl = (s: string) => /^https?:\/\/\S+$/i.test(s.trim());

/** Corpo da requisição (tela) → campos a gravar + chaves a tirar do arquivo. */
export function camposDoProduto(body: Record<string, unknown>): { campos: Record<string, unknown>; limpar: string[]; corpo?: string } {
  const campos: Record<string, unknown> = {};
  const limpar: string[] = [];
  const texto = (k: string) => {
    if (body[k] === undefined) return;
    const v = txt(body[k]).trim();
    if (v) campos[k] = v; else limpar.push(k);
  };
  for (const k of ["nome", "marca", "categoria", "imagem", "imagemAlt", "preco", "loja", "linkAfiliado", "resumo",
    "melhorPara", "titulo", "seoTitle", "metaDescription", "autor", "publicadoEm"]) texto(k);
  if (body.status !== undefined) {
    const s = txt(body.status).trim();
    if (!s || s === "publicado") limpar.push("status"); else campos.status = s;
  }
  if (body.nota !== undefined) campos.nota = Math.round(Math.min(10, Math.max(0, Number(body.nota) || 0)) * 10) / 10;
  if (body.review !== undefined) { if (body.review === false) campos.review = false; else limpar.push("review"); }

  const listaTexto = (k: string) => {
    if (body[k] === undefined) return;
    const v = lista(body[k]).map((x) => x.trim());
    if (v.length) campos[k] = v; else limpar.push(k);
  };
  ["destaques", "pros", "contras"].forEach(listaTexto);

  if (body.criterios !== undefined) {
    const v = objetos(body.criterios)
      .map((c) => ({ nome: txt(c.nome).trim(), nota: Math.round(Math.min(10, Math.max(0, Number(c.nota) || 0)) * 10) / 10, texto: txt(c.texto).trim() }))
      .filter((c) => c.nome);
    if (v.length) campos.criterios = v; else limpar.push("criterios");
  }
  if (body.ofertas !== undefined) {
    const v = objetos(body.ofertas)
      .map((o) => ({ loja: txt(o.loja).trim(), preco: txt(o.preco).trim(), link: txt(o.link).trim() }))
      .filter((o) => o.loja && o.link);
    if (v.length) campos.ofertas = v; else limpar.push("ofertas");
  }
  if (body.ficha !== undefined) {
    const v = objetos(body.ficha)
      .map((f) => ({ rotulo: txt(f.rotulo).trim(), valor: txt(f.valor).trim() }))
      .filter((f) => f.rotulo && f.valor);
    if (v.length) campos.ficha = v; else limpar.push("ficha");
  }
  const corpo = typeof body.descricao === "string" ? body.descricao.replace(/\r\n/g, "\n").trim() + "\n" : undefined;
  return { campos, limpar, corpo };
}

/** Regras que, se quebradas, derrubariam o build do site ou mandariam o leitor a lugar nenhum. */
export function validarProduto(fm: Record<string, unknown>): string | null {
  if (txt(fm.nome).trim().length < 2) return "O nome do produto precisa ter pelo menos 2 caracteres.";
  const nota = Number(fm.nota);
  if (!Number.isFinite(nota) || nota < 0 || nota > 10) return "A nota precisa ser um número de 0 a 10.";
  const link = txt(fm.linkAfiliado).trim();
  if (link && !ehUrl(link)) return "O link de afiliado precisa começar com https://";
  for (const o of objetos(fm.ofertas)) if (!ehUrl(txt(o.link))) return `O link da oferta "${txt(o.loja)}" precisa começar com https://`;
  if (txt(fm.titulo).length > 70) return "O título da página de review passa de 70 caracteres.";
  if (txt(fm.metaDescription).length > 165) return "A meta description passa de 165 caracteres.";
  return null;
}

/** Slug ocupado por produto, post ou categoria (todos moram na raiz do site). */
export function slugOcupado(slug: string): boolean {
  const c = getContentDir();
  return ["produtos", "posts", "categorias"].some((d) => fs.existsSync(path.join(c, d, `${slug}.md`)));
}

export function slugLivre(nome: string): string {
  const base = slugDoTitulo(nome) || "produto";
  if (!slugOcupado(base)) return base;
  for (let i = 2; i < 100; i++) if (!slugOcupado(`${base}-${i}`)) return `${base}-${i}`;
  return `${base}-${Date.now()}`;
}

/** Cria o arquivo do produto como rascunho (fora do site até ser publicado). */
export function criarProduto(nome: string): string {
  const slug = slugLivre(nome);
  const hoje = hojeISOBrasil();
  const raw = stringifyMd({ nome: nome.trim(), nota: 0, status: "rascunho", publicadoEm: hoje, atualizadoEm: hoje }, "");
  fs.mkdirSync(dirProdutos(), { recursive: true });
  fs.writeFileSync(caminhoProduto(slug), raw, { encoding: "utf-8", flag: "wx" });
  return slug;
}

export function gravarProduto(slug: string, raw: string, body: Record<string, unknown>): { ok: true; raw: string } | { ok: false; erro: string } {
  const { campos, limpar, corpo } = camposDoProduto(body);
  campos.atualizadoEm = hojeISOBrasil();
  const fmFinal = { ...parseMd(raw).frontmatter, ...campos };
  for (const k of limpar) delete fmFinal[k];
  const erro = validarProduto(fmFinal);
  if (erro) return { ok: false, erro };
  const novo = removerChavesFrontmatter(atualizarFrontmatter(raw, campos, corpo), limpar);
  const tmp = caminhoProduto(slug) + ".tmp";
  fs.writeFileSync(tmp, novo, "utf-8");
  fs.renameSync(tmp, caminhoProduto(slug));
  return { ok: true, raw: novo };
}

export function moverProdutoParaLixeira(slug: string): boolean {
  const origem = caminhoProduto(slug);
  if (!fs.existsSync(origem)) return false;
  fs.mkdirSync(dirLixeira(), { recursive: true });
  fs.renameSync(origem, path.join(dirLixeira(), `${slug}-${Date.now()}.md`));
  return true;
}
