/**
 * GET /api/recursos → as partes do painel que o layout do site tem e o
 * limite de título do post. Lido pelo menu lateral e pelo editor de posts.
 * Ver lib/recursos.ts.
 */
import { NextRequest, NextResponse } from "next/server";
import { exigirPapel } from "@/lib/auth";
import { MATRIZ } from "@/lib/permissoes";
import { getTemaAtivo } from "@/lib/fs";
import { recursosDoTema } from "@/lib/recursos";

export async function GET(req: NextRequest) {
  const auth = await exigirPapel(req, MATRIZ["recursos:GET"]);
  if (auth) return auth;
  return NextResponse.json({ ok: true, ...recursosDoTema(getTemaAtivo()) });
}
