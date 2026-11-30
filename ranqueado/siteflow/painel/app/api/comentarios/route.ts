/**
 * GET  /api/comentarios → { pendentes, publicados }
 * POST /api/comentarios → uma ação de moderação:
 *   { acao: "aprovar" | "recusar", id, resposta?, artigo? }   (comentário novo)
 *   { acao: "responder", artigo, indice, resposta }            (já publicado)
 *   { acao: "remover", artigo, indice }                        (já publicado)
 * Ver lib/comentarios.ts.
 */
import { NextRequest, NextResponse } from "next/server";
import { exigirPapel } from "@/lib/auth";
import { MATRIZ } from "@/lib/permissoes";
import { editarPublicado, listarComentarios, moderar } from "@/lib/comentarios";

export async function GET(req: NextRequest) {
  const auth = await exigirPapel(req, MATRIZ["comentarios:GET"]);
  if (auth) return auth;
  try {
    return NextResponse.json({ ok: true, ...listarComentarios() });
  } catch (err) {
    console.error("[api/comentarios GET]", err);
    return NextResponse.json({ ok: false, erro: "Não consegui ler os comentários." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await exigirPapel(req, MATRIZ["comentarios:POST"]);
  if (auth) return auth;
  try {
    const b = (await req.json()) as Record<string, unknown>;
    const acao = String(b.acao ?? "");
    const resposta = typeof b.resposta === "string" ? b.resposta : undefined;
    let r;
    if (acao === "aprovar" || acao === "recusar") {
      r = moderar(String(b.id ?? ""), acao, resposta, typeof b.artigo === "string" ? b.artigo : undefined);
    } else if (acao === "responder" || acao === "remover") {
      r = editarPublicado(String(b.artigo ?? ""), Number(b.indice), acao === "remover" ? { remover: true } : { resposta: resposta ?? "" });
    } else {
      return NextResponse.json({ ok: false, erro: "Ação desconhecida." }, { status: 400 });
    }
    if (!r.ok) return NextResponse.json({ ok: false, erro: r.erro }, { status: r.status });
    return NextResponse.json({ ok: true, ...listarComentarios() });
  } catch (err) {
    console.error("[api/comentarios POST]", err);
    return NextResponse.json({ ok: false, erro: "Não consegui gravar a moderação." }, { status: 500 });
  }
}
