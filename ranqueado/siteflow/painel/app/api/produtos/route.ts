/**
 * GET  /api/produtos → lista os produtos do Blog FDF (com os rankings que citam cada um)
 * POST /api/produtos → cria um produto como rascunho. Corpo: { nome }
 * Ver lib/produtos.ts.
 */
import { NextRequest, NextResponse } from "next/server";
import { exigirPapel } from "@/lib/auth";
import { MATRIZ } from "@/lib/permissoes";
import { criarProduto, listarProdutos } from "@/lib/produtos";

export async function GET(req: NextRequest) {
  const auth = await exigirPapel(req, MATRIZ["produtos:GET"]);
  if (auth) return auth;
  try {
    return NextResponse.json({ ok: true, produtos: listarProdutos() });
  } catch (err) {
    console.error("[api/produtos GET]", err);
    return NextResponse.json({ ok: false, erro: "Não consegui listar os produtos." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await exigirPapel(req, MATRIZ["produtos:POST"]);
  if (auth) return auth;
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const nome = String(body.nome ?? "").trim();
    if (nome.length < 2) return NextResponse.json({ ok: false, erro: "Dê um nome ao produto (pelo menos 2 caracteres)." }, { status: 400 });
    if (nome.length > 120) return NextResponse.json({ ok: false, erro: "Nome muito longo (até 120 caracteres)." }, { status: 400 });
    const slug = criarProduto(nome);
    return NextResponse.json({ ok: true, slug }, { status: 201 });
  } catch (err) {
    console.error("[api/produtos POST]", err);
    return NextResponse.json({ ok: false, erro: "Não consegui criar o produto." }, { status: 500 });
  }
}
