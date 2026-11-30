/**
 * lib/comentarios.ts — moderação dos comentários do Blog Discover (layout Lume). SÓ servidor.
 *
 * Caminho de um comentário:
 *  1. O leitor envia pelo formulário do artigo -> /api/submissao grava em
 *     dados/leads.json com formularioId "comentario" e camposExtras.artigo
 *     (slug do post). Status "novo" = aguardando moderação.
 *  2. Aprovar -> o comentário entra em `comentarios:` do post (nome, data,
 *     texto e, se houver, a resposta da redação) e o envio passa a
 *     "convertido". Aparece no site na próxima atualização.
 *  3. Recusar -> o envio passa a "descartado" e nada vai para o site.
 * O e-mail do leitor fica só no painel, nunca no arquivo do post.
 */
import path from "path";
import { atualizarFrontmatter, getContentDir, lerArquivo, listarArquivos, parseMd, removerChavesFrontmatter } from "@/lib/fs";
import { lerDados, salvarDados } from "@/lib/dados";
import { ID_FORMULARIO_COMENTARIO } from "@/lib/formularios-regras";
import { gravarAtomico } from "@/lib/servicos-fs";
import type { Lead } from "@/mock/types";

export interface ComentarioPublicado { nome: string; data: string; texto: string; resposta?: string }

export interface Pendente {
  id: string; artigo: string; tituloArtigo: string; artigoExiste: boolean;
  nome: string; email: string; texto: string; data: string;
}
export interface Publicado extends ComentarioPublicado { artigo: string; tituloArtigo: string; indice: number }

const caminhoPost = (slug: string) => path.join(getContentDir(), "posts", `${slug}.md`);
const slugValido = (s: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);

function comentariosDoPost(fm: Record<string, unknown>): ComentarioPublicado[] {
  if (!Array.isArray(fm.comentarios)) return [];
  return (fm.comentarios as Record<string, unknown>[])
    .filter((c) => c && typeof c === "object")
    .map((c) => ({
      nome: String(c.nome ?? ""), data: String(c.data ?? ""), texto: String(c.texto ?? ""),
      ...(String(c.resposta ?? "").trim() ? { resposta: String(c.resposta) } : {}),
    }));
}

function tituloDe(slug: string): { titulo: string; existe: boolean } {
  if (!slugValido(slug)) return { titulo: slug || "(artigo não informado)", existe: false };
  const raw = lerArquivo(caminhoPost(slug));
  if (!raw) return { titulo: slug, existe: false };
  return { titulo: String(parseMd(raw).frontmatter.titulo ?? slug), existe: true };
}

/** Artigo do comentário: camposExtras.artigo; na falta, o caminho da página de origem. */
function artigoDoLead(l: Lead): string {
  const extra = String(l.camposExtras?.artigo ?? "").trim();
  if (extra) return extra;
  return String(l.paginaOrigem ?? "").replace(/^https?:\/\/[^/]+/, "").replace(/^\/+|\/+$/g, "").split("/").pop() ?? "";
}

export function listarComentarios(): { pendentes: Pendente[]; publicados: Publicado[] } {
  const leads = lerDados<Lead[]>("leads.json", []);
  const pendentes = leads
    .filter((l) => l.formularioId === ID_FORMULARIO_COMENTARIO && l.status === "novo")
    .map((l) => {
      const artigo = artigoDoLead(l);
      const t = tituloDe(artigo);
      return { id: l.id, artigo, tituloArtigo: t.titulo, artigoExiste: t.existe, nome: l.nome, email: l.email, texto: l.mensagem, data: l.data };
    });

  const publicados: Publicado[] = [];
  const dir = path.join(getContentDir(), "posts");
  for (const arq of listarArquivos(dir)) {
    const fm = parseMd(lerArquivo(path.join(dir, arq)) ?? "").frontmatter;
    const artigo = arq.replace(/\.md$/, "");
    comentariosDoPost(fm).forEach((c, indice) => publicados.push({ ...c, artigo, tituloArtigo: String(fm.titulo ?? artigo), indice }));
  }
  publicados.sort((a, b) => b.data.localeCompare(a.data));
  return { pendentes, publicados };
}

function gravarComentarios(slug: string, lista: ComentarioPublicado[]): void {
  const raw = lerArquivo(caminhoPost(slug));
  if (!raw) throw new Error("Artigo não encontrado.");
  const novo = lista.length
    ? atualizarFrontmatter(raw, { comentarios: lista })
    : removerChavesFrontmatter(raw, ["comentarios"]);
  gravarAtomico(caminhoPost(slug), novo);
}

export function moderar(idLead: string, acao: "aprovar" | "recusar", resposta?: string, artigoCorrigido?: string): { ok: true } | { ok: false; erro: string; status: number } {
  const leads = lerDados<Lead[]>("leads.json", []);
  const lead = leads.find((l) => l.id === idLead && l.formularioId === ID_FORMULARIO_COMENTARIO);
  if (!lead) return { ok: false, erro: "Comentário não encontrado.", status: 404 };
  if (lead.status !== "novo") return { ok: false, erro: "Este comentário já foi moderado.", status: 409 };

  if (acao === "aprovar") {
    const artigo = (artigoCorrigido || artigoDoLead(lead)).trim();
    if (!slugValido(artigo) || !lerArquivo(caminhoPost(artigo))) {
      return { ok: false, erro: "O artigo deste comentário não existe mais. Escolha o artigo certo antes de aprovar.", status: 422 };
    }
    const fm = parseMd(lerArquivo(caminhoPost(artigo)) ?? "").frontmatter;
    const lista = comentariosDoPost(fm);
    const texto = String(lead.mensagem ?? "").trim();
    if (!texto) return { ok: false, erro: "Comentário vazio.", status: 422 };
    lista.push({
      nome: String(lead.nome ?? "").trim().slice(0, 80) || "Leitor",
      data: String(lead.data ?? "").slice(0, 10),
      texto: texto.slice(0, 2000),
      ...(resposta?.trim() ? { resposta: resposta.trim().slice(0, 2000) } : {}),
    });
    gravarComentarios(artigo, lista);
  }
  // Leitura → alteração → gravação sem await no meio (mesma regra de /api/submissao).
  const atuais = lerDados<Lead[]>("leads.json", []);
  const alvo = atuais.find((l) => l.id === idLead);
  if (alvo) alvo.status = acao === "aprovar" ? "convertido" : "descartado";
  salvarDados("leads.json", atuais);
  return { ok: true };
}

/** Comentário já publicado: muda a resposta da redação ou tira do artigo. */
export function editarPublicado(artigo: string, indice: number, mudanca: { resposta?: string; remover?: boolean }): { ok: true } | { ok: false; erro: string; status: number } {
  if (!slugValido(artigo)) return { ok: false, erro: "Artigo inválido.", status: 400 };
  const raw = lerArquivo(caminhoPost(artigo));
  if (!raw) return { ok: false, erro: "Artigo não encontrado.", status: 404 };
  const lista = comentariosDoPost(parseMd(raw).frontmatter);
  if (!Number.isInteger(indice) || indice < 0 || indice >= lista.length) return { ok: false, erro: "Comentário não encontrado.", status: 404 };
  if (mudanca.remover) lista.splice(indice, 1);
  else if (mudanca.resposta !== undefined) {
    const r = mudanca.resposta.trim().slice(0, 2000);
    if (r) lista[indice].resposta = r; else delete lista[indice].resposta;
  }
  gravarComentarios(artigo, lista);
  return { ok: true };
}
