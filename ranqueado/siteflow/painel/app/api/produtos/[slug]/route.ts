/**
 * GET    /api/produtos/:slug → um produto
 * PATCH  /api/produtos/:slug → grava os campos enviados (vazio = sai do arquivo)
 * DELETE /api/produtos/:slug → lixeira; recusado se algum ranking ainda cita o produto
 * O endereço (slug) do produto não muda depois de criado: rankings e
 * comparativos apontam para ele. Ver lib/produtos.ts.
 */
import { NextRequest, NextResponse } from "next/server";
import { exigirPapel, validarSlug } from "@/lib/auth";
import { MATRIZ } from "@/lib/permissoes";
import { lerArquivo } from "@/lib/fs";
import { caminhoProduto, gravarProduto, moverProdutoParaLixeira, produtoParaApi, rankingsQueCitam } from "@/lib/produtos";

type Ctx = { params: Promise<{ slug: string }> };

export async function GET(req: NextRequest, { params }: Ctx) {
  const auth = await exigirPapel(req, MATRIZ["produtos/[slug]:GET"]);
  if (auth) return auth;
  const { slug } = await params;
  if (!validarSlug(slug)) return NextResponse.json({ ok: false, erro: "Slug inválido" }, { status: 400 });
  const raw = lerArquivo(caminhoProduto(slug));
  if (!raw) return NextResponse.json({ ok: false, erro: "Produto não encontrado" }, { status: 404 });
  return NextResponse.json({ ok: true, produto: produtoParaApi(slug, raw) });
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const auth = await exigirPapel(req, MATRIZ["produtos/[slug]:PATCH"]);
  if (auth) return auth;
  try {
    const { slug } = await params;
    if (!validarSlug(slug)) return NextResponse.json({ ok: false, erro: "Slug inválido" }, { status: 400 });
    const raw = lerArquivo(caminhoProduto(slug));
    if (!raw) return NextResponse.json({ ok: false, erro: "Produto não encontrado" }, { status: 404 });
    const body = (await req.json()) as Record<string, unknown>;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ ok: false, erro: "Corpo inválido" }, { status: 400 });
    }
    const r = gravarProduto(slug, raw, body);
    if (!r.ok) return NextResponse.json({ ok: false, erro: r.erro }, { status: 400 });
    return NextResponse.json({ ok: true, produto: produtoParaApi(slug, r.raw) });
  } catch (err) {
    console.error("[api/produtos PATCH]", err);
    return NextResponse.json({ ok: false, erro: "Não consegui salvar o produto." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  const auth = await exigirPapel(req, MATRIZ["produtos/[slug]:DELETE"]);
  if (auth) return auth;
  const { slug } = await params;
  if (!validarSlug(slug)) return NextResponse.json({ ok: false, erro: "Slug inválido" }, { status: 400 });
  const citado = rankingsQueCitam(slug);
  if (citado.length) {
    return NextResponse.json({
      ok: false,
      erro: `Este produto está em ${citado.length === 1 ? "um ranking" : `${citado.length} rankings`}: ${citado.map((r) => r.titulo).join("; ")}. Tire-o do ranking antes de mandar para a lixeira.`,
      rankings: citado,
    }, { status: 409 });
  }
  if (!moverProdutoParaLixeira(slug)) return NextResponse.json({ ok: false, erro: "Produto não encontrado" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
