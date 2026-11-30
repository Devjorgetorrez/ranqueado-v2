"use client";
/**
 * useRecursos — partes do painel que o layout do site tem (ver lib/recursos.ts).
 * Uma busca só por sessão do navegador, compartilhada por todas as telas.
 * Enquanto carrega, devolve o padrão (painel de site de serviço) com
 * `carregado: false`, para a tela não piscar escondendo e mostrando itens.
 */
import { useEffect, useState } from "react";
import { RECURSOS_PADRAO, type RecursosLayout } from "@/lib/recursos";
import { definirTituloMax } from "@/lib/posts-regras";

let cache: RecursosLayout | null = null;
let emVoo: Promise<RecursosLayout> | null = null;

function buscar(): Promise<RecursosLayout> {
  if (cache) return Promise.resolve(cache);
  emVoo ??= fetch("/api/recursos")
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      cache = d?.ok ? { tema: d.tema, produto: d.produto, recursos: d.recursos, tituloMax: d.tituloMax } : RECURSOS_PADRAO;
      definirTituloMax(cache.tituloMax);
      return cache;
    })
    .catch(() => {
      emVoo = null; // tenta de novo na próxima tela
      return RECURSOS_PADRAO;
    });
  return emVoo;
}

export function useRecursos(): RecursosLayout & { carregado: boolean } {
  const [r, setR] = useState<RecursosLayout | null>(cache);
  useEffect(() => {
    let vivo = true;
    void buscar().then((x) => { if (vivo) setR(x); });
    return () => { vivo = false; };
  }, []);
  return { ...(r ?? RECURSOS_PADRAO), carregado: r !== null };
}
