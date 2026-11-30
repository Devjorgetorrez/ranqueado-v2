/**
 * POST /api/util → endpoint PÚBLICO que o botão "Este conteúdo foi útil?" do
 *                   site chama. Corpo: { artigo: "<slug do post>", voto: "sim" | "nao" }
 * GET  /api/util → contagem por artigo, para o painel (administrador e editor).
 *
 * Mesmas proteções de /api/submissao: CORS restrito ao domínio do site,
 * corpo pequeno e limite por IP e global. Não grava dado pessoal
 * (ver lib/util-votos.ts).
 */
import { NextRequest, NextResponse } from "next/server";
import { exigirPapel } from "@/lib/auth";
import { MATRIZ } from "@/lib/permissoes";
import { origensPermitidas } from "@/lib/formularios-dados";
import { criarLimiteSubmissao, ipDoCliente } from "@/lib/limite-submissao";
import { artigoExiste, listarVotos, registrarVoto } from "@/lib/util-votos";

// Voto é um clique: limite mais folgado que o do formulário, mas ainda por hora.
const limite = criarLimiteSubmissao(Date.now, 30, 2000);

function cors(req: NextRequest): Record<string, string> {
  const h: Record<string, string> = {
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "600",
    Vary: "Origin",
  };
  const origem = req.headers.get("origin");
  if (origem && origensPermitidas().includes(origem)) h["Access-Control-Allow-Origin"] = origem;
  return h;
}
const bloqueada = (req: NextRequest) => {
  const o = req.headers.get("origin");
  return !!o && !origensPermitidas().includes(o);
};
const resp = (req: NextRequest, corpo: unknown, status = 200) => NextResponse.json(corpo, { status, headers: cors(req) });

export async function POST(req: NextRequest) {
  try {
    if (bloqueada(req)) return resp(req, { ok: false, erro: "Origem não autorizada." }, 403);
    if (limite.tentar(ipDoCliente(req.headers.get("x-forwarded-for"), req.headers.get("x-real-ip")))) {
      return resp(req, { ok: false, erro: "Muitos votos em pouco tempo." }, 429);
    }
    const texto = await req.text();
    if (texto.length > 1024) return resp(req, { ok: false, erro: "Pedido grande demais." }, 413);
    let b: Record<string, unknown>;
    try { b = JSON.parse(texto); } catch { return resp(req, { ok: false, erro: "Pedido inválido." }, 400); }
    const artigo = String(b?.artigo ?? "").trim();
    const voto = b?.voto === "sim" ? "sim" : b?.voto === "nao" ? "nao" : null;
    if (!voto) return resp(req, { ok: false, erro: "Voto inválido." }, 400);
    if (!artigoExiste(artigo)) return resp(req, { ok: false, erro: "Artigo não encontrado." }, 404);
    registrarVoto(artigo, voto);
    return resp(req, { ok: true });
  } catch (err) {
    console.error("[api/util POST]", err);
    return resp(req, { ok: false, erro: "Erro interno." }, 500);
  }
}

export async function GET(req: NextRequest) {
  const auth = await exigirPapel(req, MATRIZ["util:GET"]);
  if (auth) return auth;
  return NextResponse.json({ ok: true, artigos: listarVotos() });
}

export async function OPTIONS(req: NextRequest) {
  if (bloqueada(req)) return new NextResponse(null, { status: 403 });
  return new NextResponse(null, { status: 204, headers: cors(req) });
}
