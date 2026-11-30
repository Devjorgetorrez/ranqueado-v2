"use client";
/**
 * Painel inicial (Blog Discover): "Este conteúdo foi útil?". Mostra os
 * artigos mais úteis e os que mais pedem revisão (mais "não"), a partir dos
 * votos dos leitores (/api/util). Só aparece quando o layout tem o recurso
 * `discover` e para quem pode ler (administrador e editor).
 */
import { ThumbsDown, ThumbsUp } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CabecalhoPainel, Painel } from "@/components/ui";
import { useRecursos } from "@/lib/useRecursos";
import type { UtilArtigo } from "@/lib/util-votos";

const MINIMO_VOTOS = 3; // abaixo disso a porcentagem engana
const CORTE_UTIL = 60;  // % de "sim" que separa "mais úteis" de "para revisar" (um artigo nunca aparece nas duas)

function Linha({ a }: { a: UtilArtigo }) {
  return (
    <li className="flex items-center gap-2 px-3 py-2">
      <Link href={`/posts/${a.artigo}`} className="min-w-0 flex-1 truncate text-[12px] text-ink hover:text-primary">{a.titulo}</Link>
      <span className="inline-flex items-center gap-1 text-[11px] text-success"><ThumbsUp size={11} />{a.sim}</span>
      <span className="inline-flex items-center gap-1 text-[11px] text-danger"><ThumbsDown size={11} />{a.nao}</span>
      <span className="w-10 text-right font-mono text-[11px] font-semibold text-ink">{a.util}%</span>
    </li>
  );
}

export function QuadroUtil() {
  const { recursos, carregado } = useRecursos();
  const [artigos, setArtigos] = useState<UtilArtigo[] | null>(null);
  const ativo = carregado && recursos.includes("discover");

  useEffect(() => {
    if (!ativo) return;
    fetch("/api/util", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setArtigos(d?.ok ? d.artigos : null))
      .catch(() => setArtigos(null));
  }, [ativo]);

  if (!ativo || artigos === null) return null;

  const comVotos = artigos.filter((a) => a.total >= MINIMO_VOTOS);
  const maisUteis = comVotos.filter((a) => a.util >= CORTE_UTIL).sort((a, b) => b.util - a.util || b.total - a.total).slice(0, 5);
  const revisar = comVotos.filter((a) => a.util < CORTE_UTIL).sort((a, b) => a.util - b.util || b.nao - a.nao).slice(0, 5);
  const total = artigos.reduce((s, a) => s + a.total, 0);

  return (
    <Painel padding={false} className="mt-3">
      <div className="px-3 pt-3">
        <CabecalhoPainel
          titulo="Este conteúdo foi útil?"
          descricao={total === 0
            ? "Nenhum voto ainda. Os leitores votam no fim de cada artigo."
            : `${total} voto${total === 1 ? "" : "s"} em ${artigos.length} artigo${artigos.length === 1 ? "" : "s"}. A porcentagem só aparece a partir de ${MINIMO_VOTOS} votos.`}
        />
      </div>
      {total > 0 && (
        <div className="grid border-t border-line md:grid-cols-2 md:divide-x md:divide-line">
          <div>
            <p className="px-3 pt-2 text-[10.5px] font-semibold uppercase tracking-wider text-success">Mais úteis</p>
            {maisUteis.length ? <ul className="divide-y divide-line">{maisUteis.map((a) => <Linha key={a.artigo} a={a} />)}</ul>
              : <p className="px-3 py-3 text-[11.5px] text-ink-muted">Nenhum artigo com {CORTE_UTIL}% ou mais de “sim” (mínimo de {MINIMO_VOTOS} votos).</p>}
          </div>
          <div>
            <p className="px-3 pt-2 text-[10.5px] font-semibold uppercase tracking-wider text-danger">Para revisar</p>
            {revisar.length ? <ul className="divide-y divide-line">{revisar.map((a) => <Linha key={a.artigo} a={a} />)}</ul>
              : <p className="px-3 py-3 text-[11.5px] text-ink-muted">Nenhum artigo abaixo de {CORTE_UTIL}% de “sim”.</p>}
          </div>
        </div>
      )}
    </Painel>
  );
}
