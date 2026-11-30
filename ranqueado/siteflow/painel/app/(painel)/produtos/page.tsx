"use client";

/**
 * Produtos (Blog FDF) — lista de content/produtos/*.md. Tela autocontida:
 * busca direto de /api/produtos (lib/produtos.ts), como a de Serviços.
 */
import { AlertCircle, ExternalLink, Plus, Search, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";

import { Badge, Botao, Vazio } from "@/components/ui";
import { useBaseSite } from "@/lib/useDominio";
import type { ProdutoApi } from "@/lib/produtos";

export default function ProdutosPage() {
  const { data: sessao } = useSession();
  const papel = (sessao?.user as { papel?: string } | undefined)?.papel;
  const podeEditar = papel === "administrador" || papel === "editor";
  const { base: baseSite } = useBaseSite();

  const [produtos, setProdutos] = useState<ProdutoApi[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [busca, setBusca] = useState("");

  const carregar = async () => {
    setCarregando(true);
    try {
      const data = await (await fetch("/api/produtos", { cache: "no-store" })).json();
      if (!data.ok) throw new Error(data.erro || "Não consegui listar os produtos.");
      setProdutos(data.produtos);
      setErro("");
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar os produtos.");
    } finally {
      setCarregando(false);
    }
  };
  useEffect(() => { void carregar(); }, []);

  const excluir = async (p: ProdutoApi) => {
    if (!confirm(`Mandar "${p.nome}" para a lixeira?`)) return;
    const data = await (await fetch(`/api/produtos/${encodeURIComponent(p.slug)}`, { method: "DELETE" })).json();
    if (data.ok) setProdutos((l) => l.filter((x) => x.slug !== p.slug));
    else alert(data.erro || "Não consegui mandar para a lixeira.");
  };

  const visiveis = useMemo(() => {
    const q = busca.trim().toLowerCase();
    if (!q) return produtos;
    return produtos.filter((p) => [p.nome, p.marca, p.categoria, p.slug].some((x) => x.toLowerCase().includes(q)));
  }, [produtos, busca]);

  return (
    <div className="flex flex-col gap-0">
      <div className="flex items-center justify-between border-b border-line px-6 py-4">
        <div>
          <h1 className="font-display text-[18px] font-semibold tracking-tight text-ink">Produtos</h1>
          <p className="mt-0.5 text-[11.5px] text-ink-muted">
            {carregando ? "Carregando…" : `${produtos.length} produto${produtos.length === 1 ? "" : "s"} · cada um aparece no ranking, na própria análise e nos comparativos`}
          </p>
        </div>
        {podeEditar && (
          <Link href="/produtos/novo">
            <Botao tamanho="sm"><Plus size={12} /> Adicionar produto</Botao>
          </Link>
        )}
      </div>

      {erro && (
        <p className="flex items-center gap-1.5 border-b border-line bg-danger/10 px-6 py-2 text-[12px] text-danger">
          <AlertCircle size={12} /> {erro}
        </p>
      )}

      <div className="flex items-center gap-2 border-b border-line bg-surface px-6 py-2.5">
        <div className="relative max-w-xs flex-1">
          <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-muted" />
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome, marca ou categoria…"
            className="h-7 w-full rounded-[var(--radius)] border border-line bg-surface-2 pl-7 pr-3 text-[12px] text-ink placeholder:text-ink-muted/70 outline-none focus:border-primary"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[12px]">
          <thead>
            <tr className="border-b border-line bg-surface">
              <th className="px-3 py-2.5 text-left font-medium text-ink-muted">Produto</th>
              <th className="px-3 py-2.5 text-left font-medium text-ink-muted">Categoria</th>
              <th className="px-3 py-2.5 text-center font-medium text-ink-muted">Nota</th>
              <th className="px-3 py-2.5 text-left font-medium text-ink-muted">Preço</th>
              <th className="px-3 py-2.5 text-left font-medium text-ink-muted">Rankings</th>
              <th className="px-3 py-2.5 text-left font-medium text-ink-muted">Situação</th>
              <th className="w-16 px-3 py-2.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {visiveis.length === 0 ? (
              <tr><td colSpan={7} className="py-12 text-center text-[12px] text-ink-muted">{carregando ? "Carregando…" : "Nenhum produto encontrado."}</td></tr>
            ) : visiveis.map((p) => (
              <tr key={p.slug} className="group transition-colors hover:bg-secondary/60">
                <td className="px-3 py-2">
                  <div className="flex items-center gap-2.5">
                    <div className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded border border-line bg-surface">
                      {p.imagem ? <img src={p.imagem.startsWith("http") ? p.imagem : `${baseSite ?? ""}${p.imagem}`} alt="" className="max-h-full w-auto object-contain" /> : <span className="text-[10px] text-ink-muted">—</span>}
                    </div>
                    <div className="min-w-0">
                      <Link href={`/produtos/${p.slug}`} className="block truncate font-medium text-ink hover:text-primary">{p.nome}</Link>
                      <span className="block truncate font-mono text-[10.5px] text-ink-muted">/{p.slug}{p.marca ? ` · ${p.marca}` : ""}</span>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-2 text-ink-muted">{p.categoria || "—"}</td>
                <td className="px-3 py-2 text-center">
                  <span className="inline-flex items-center gap-1 font-mono text-[11.5px] font-semibold text-ink">
                    <Star size={11} className="fill-accent text-accent" />{p.nota.toFixed(1).replace(".", ",")}
                  </span>
                </td>
                <td className="px-3 py-2 text-ink">{p.preco || "—"}{p.loja ? <span className="text-ink-muted"> · {p.loja}</span> : ""}</td>
                <td className="px-3 py-2 text-ink-muted">
                  {p.rankings.length === 0 ? <span className="text-ink-muted/60">nenhum</span> : p.rankings.map((r) => (
                    <Link key={r.slug} href={`/posts/${r.slug}`} className="block truncate hover:text-primary">{r.titulo}</Link>
                  ))}
                </td>
                <td className="px-3 py-2">
                  {p.status === "rascunho" ? <Badge tom="neutro">Rascunho</Badge> : <Badge tom="sucesso">Publicado</Badge>}
                  {!p.review && <span className="ml-1 text-[10.5px] text-ink-muted">sem página própria</span>}
                </td>
                <td className="px-2 py-2">
                  <div className="flex items-center justify-end gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    {baseSite && p.review && p.status !== "rascunho" && (
                      <a href={`${baseSite}/${p.slug}`} target="_blank" rel="noopener noreferrer" title="Ver no site"
                         className="flex h-6 w-6 items-center justify-center rounded text-ink-muted hover:bg-secondary hover:text-ink"><ExternalLink size={12} /></a>
                    )}
                    {podeEditar && (
                      <button type="button" title="Lixeira" onClick={() => excluir(p)}
                              className="flex h-6 w-6 items-center justify-center rounded text-ink-muted hover:bg-danger/10 hover:text-danger"><Trash2 size={12} /></button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!carregando && produtos.length === 0 && !erro && (
        <div className="p-6">
          <Vazio icone={<Badge tom="neutro">Produtos</Badge>} titulo="Nenhum produto cadastrado"
                 descricao="Cada produto vira um bloco no ranking, uma página de análise e entra nos comparativos." />
        </div>
      )}
    </div>
  );
}
