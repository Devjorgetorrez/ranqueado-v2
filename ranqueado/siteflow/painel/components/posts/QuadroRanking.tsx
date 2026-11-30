"use client";
/**
 * Quadro "Ranking" do editor de posts (Blog FDF, layout Veredito). Só aparece
 * quando o layout declara o recurso `produtos` (lib/recursos.ts).
 *
 * Monta, sem mexer no texto, o que o site desenha em volta dele:
 *   produtos na ordem + selo -> tabela rápida e blocos "1º · Melhor no geral"
 *   colunas                 -> tabela comparativa (rótulos da ficha técnica)
 *   títulos                 -> H2 de cada parte (vazio = padrão do layout)
 *   comparativos            -> páginas /<a>-vs-<b> que entram no Google
 * O texto do artigo continua no editor: a introdução vai antes da tabela e o
 * resto depois dos produtos (ou use a linha <!-- produtos --> para marcar).
 */
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AreaTexto, Botao, Campo, Entrada, PainelRecolhivel, Rotulo, Selecao } from "@/components/ui";
import type { ProdutoApi } from "@/lib/produtos";
import type { Post } from "@/mock/types";

interface Props {
  post: Post;
  editar: (patch: Partial<Post>) => void;
}

export function QuadroRanking({ post, editar }: Props) {
  const [produtos, setProdutos] = useState<ProdutoApi[]>([]);
  const [escolha, setEscolha] = useState("");
  useEffect(() => {
    fetch("/api/produtos", { cache: "no-store" }).then((r) => r.json()).then((d) => { if (d.ok) setProdutos(d.produtos); }).catch(() => {});
  }, []);

  const ehRanking = post.tipo === "ranking";
  const lista = post.produtos ?? [];
  const porSlug = useMemo(() => new Map(produtos.map((p) => [p.slug, p])), [produtos]);
  const nome = (s: string) => porSlug.get(s)?.nome ?? s;

  // Colunas possíveis: rótulos da ficha dos produtos escolhidos, na ordem em que aparecem
  const rotulos = useMemo(() => {
    const vistos: string[] = [];
    for (const r of lista) for (const f of porSlug.get(r.produto)?.ficha ?? []) if (!vistos.includes(f.rotulo)) vistos.push(f.rotulo);
    return vistos;
  }, [lista, porSlug]);
  const colunas = post.tabelaAtributos ?? [];
  const cmps = post.comparativos ?? [];

  const mover = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= lista.length) return;
    const nova = [...lista];
    [nova[i], nova[j]] = [nova[j], nova[i]];
    editar({ produtos: nova });
  };
  const disponiveis = produtos.filter((p) => !lista.some((r) => r.produto === p.slug));

  return (
    <PainelRecolhivel titulo="Ranking (Blog FDF)" inicialAberto>
      <div className="space-y-4">
        <div className="flex gap-1 rounded-[var(--radius)] bg-surface p-1">
          {(["ranking", "guia"] as const).map((t) => (
            <button key={t} type="button" onClick={() => editar({ tipo: t })}
              className={`flex-1 rounded px-2 py-1.5 text-[12px] font-medium ${post.tipo === t || (t === "guia" && !ehRanking) ? "bg-primary text-white" : "text-ink-muted hover:text-ink"}`}>
              {t === "ranking" ? "Ranking de produtos" : "Artigo comum (guia)"}
            </button>
          ))}
        </div>

        {!ehRanking ? (
          <p className="text-[11px] text-ink-muted">Artigo sem tabela de produtos. Mude para “Ranking de produtos” para montar a lista.</p>
        ) : (
          <>
            <div>
              <Rotulo>Produtos, na ordem do ranking</Rotulo>
              {lista.length === 0 && <p className="mt-1 rounded border border-dashed border-line px-3 py-3 text-center text-[11px] text-ink-muted">Nenhum produto ainda. Escolha abaixo.</p>}
              <ol className="mt-1 space-y-1.5">
                {lista.map((r, i) => {
                  const p = porSlug.get(r.produto);
                  return (
                    <li key={r.produto} className="rounded border border-line bg-surface p-2">
                      <div className="flex items-center gap-1.5">
                        <span className="w-5 text-center font-mono text-[11px] font-semibold text-ink-muted">{i + 1}º</span>
                        <Link href={`/produtos/${r.produto}`} className="min-w-0 flex-1 truncate text-[12px] font-medium text-ink hover:text-primary">{nome(r.produto)}</Link>
                        {p && <span className="font-mono text-[10.5px] text-ink-muted">{p.nota.toFixed(1).replace(".", ",")}</span>}
                        <button type="button" title="Subir" onClick={() => mover(i, -1)} className="text-ink-muted hover:text-ink disabled:opacity-30" disabled={i === 0}><ArrowUp size={12} /></button>
                        <button type="button" title="Descer" onClick={() => mover(i, 1)} className="text-ink-muted hover:text-ink disabled:opacity-30" disabled={i === lista.length - 1}><ArrowDown size={12} /></button>
                        <button type="button" title="Tirar do ranking" onClick={() => editar({ produtos: lista.filter((x) => x.produto !== r.produto), comparativos: cmps.filter((c) => c.a !== r.produto && c.b !== r.produto) })} className="text-ink-muted hover:text-danger"><Trash2 size={12} /></button>
                      </div>
                      <Entrada value={r.selo ?? ""} onChange={(e) => editar({ produtos: lista.map((x) => (x.produto === r.produto ? { ...x, selo: e.target.value } : x)) })}
                        placeholder="Selo (ex.: Melhor no geral, Melhor custo-benefício)" className="mt-1 h-7 py-0" />
                      {!p && produtos.length > 0 && <p className="mt-1 text-[10.5px] text-danger">Produto não encontrado em Produtos: o site vai ignorá-lo.</p>}
                      {p?.status === "rascunho" && <p className="mt-1 text-[10.5px] text-danger">Produto em rascunho: não aparece no site.</p>}
                    </li>
                  );
                })}
              </ol>
              <div className="mt-2 flex gap-1.5">
                <Selecao value={escolha} onChange={(e) => setEscolha(e.target.value)}>
                  <option value="">Adicionar produto…</option>
                  {[...disponiveis].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR")).map((p) => (
                    <option key={p.slug} value={p.slug}>{p.nome}{p.categoria ? ` (${p.categoria})` : ""}</option>
                  ))}
                </Selecao>
                <Botao tamanho="sm" variante="secundario" disabled={!escolha} onClick={() => { editar({ produtos: [...lista, { produto: escolha }] }); setEscolha(""); }}><Plus size={11} /> Pôr</Botao>
              </div>
              <Link href="/produtos/novo" className="mt-1 inline-block text-[11px] text-primary hover:underline">Cadastrar um produto novo</Link>
            </div>

            <div>
              <Rotulo>Colunas da tabela comparativa</Rotulo>
              {rotulos.length === 0 ? (
                <p className="mt-1 text-[11px] text-ink-muted">Os itens aparecem quando os produtos tiverem ficha técnica.</p>
              ) : (
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {rotulos.map((r) => {
                    const marcado = colunas.includes(r);
                    return (
                      <button key={r} type="button"
                        onClick={() => editar({ tabelaAtributos: marcado ? colunas.filter((x) => x !== r) : rotulos.filter((x) => colunas.includes(x) || x === r) })}
                        className={`rounded-full border px-2.5 py-1 text-[11px] ${marcado ? "border-primary bg-primary/10 text-primary" : "border-line text-ink-muted hover:text-ink"}`}>
                        {marcado ? "✓ " : ""}{r}
                      </button>
                    );
                  })}
                </div>
              )}
              <p className="mt-1 text-[10.5px] text-ink-muted">Nenhuma marcada = sem tabela comparativa (fica só a tabela rápida).</p>
            </div>

            <div className="space-y-2">
              <Rotulo>Títulos das partes (H2)</Rotulo>
              <Campo label="Tabela rápida" dica="Vazio = “<palavra-chave>: comparativo rápido”."><Entrada value={post.tituloTabela ?? ""} onChange={(e) => editar({ tituloTabela: e.target.value })} /></Campo>
              <Campo label="Tabela comparativa" dica="Vazio = “Tabela comparativa”."><Entrada value={post.tituloComparativa ?? ""} onChange={(e) => editar({ tituloComparativa: e.target.value })} /></Campo>
              <Campo label="Lista de produtos" dica="Ex.: As 5 melhores air fryers em detalhe."><Entrada value={post.tituloLista ?? ""} onChange={(e) => editar({ tituloLista: e.target.value })} /></Campo>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <Rotulo>Comparativos (A vs B)</Rotulo>
                <Botao tamanho="sm" variante="fantasma" disabled={lista.length < 2}
                  onClick={() => editar({ comparativos: [...cmps, { a: lista[0]?.produto ?? "", b: lista[1]?.produto ?? "" }] })}><Plus size={11} /> Adicionar</Botao>
              </div>
              <p className="mb-1.5 text-[10.5px] text-ink-muted">Cada par vira uma página própria no Google. Escolha só os que as pessoas realmente buscam.</p>
              <ul className="space-y-1.5">
                {cmps.map((c, i) => {
                  const mudar = (patch: Partial<typeof c>) => editar({ comparativos: cmps.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
                  return (
                    <li key={i} className="rounded border border-line bg-surface p-2">
                      <div className="grid grid-cols-[1fr_auto_1fr_20px] items-center gap-1.5">
                        <Selecao value={c.a} onChange={(e) => mudar({ a: e.target.value })}>{lista.map((r) => <option key={r.produto} value={r.produto}>{nome(r.produto)}</option>)}</Selecao>
                        <span className="text-[10px] font-semibold text-ink-muted">vs</span>
                        <Selecao value={c.b} onChange={(e) => mudar({ b: e.target.value })}>{lista.map((r) => <option key={r.produto} value={r.produto}>{nome(r.produto)}</option>)}</Selecao>
                        <button type="button" title="Remover" onClick={() => editar({ comparativos: cmps.filter((_, j) => j !== i) })} className="text-ink-muted hover:text-danger"><Trash2 size={12} /></button>
                      </div>
                      {c.a === c.b && <p className="mt-1 text-[10.5px] text-danger">Escolha dois produtos diferentes.</p>}
                      <AreaTexto rows={2} value={c.veredito ?? ""} onChange={(e) => mudar({ veredito: e.target.value })}
                        placeholder="Veredito (opcional). Vazio = o site escreve um a partir das notas." className="mt-1" />
                    </li>
                  );
                })}
              </ul>
            </div>
          </>
        )}
      </div>
    </PainelRecolhivel>
  );
}
