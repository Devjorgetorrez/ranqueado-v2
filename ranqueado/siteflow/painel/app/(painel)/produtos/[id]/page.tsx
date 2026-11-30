"use client";

/**
 * Editor de produto (Blog FDF). Cada parte do formulário corresponde a uma
 * parte visível no site:
 *   Nota e critérios  -> selo de nota e barras de "Nota por critério"
 *   Onde comprar      -> botão "Confira o preço" (link de afiliado) e lista de lojas
 *   Destaques, prós e contras, ficha técnica -> bloco do produto no ranking
 *   Descrição         -> 3-4 parágrafos do bloco e abertura da página de review
 *   Página de análise -> /<slug> (pode ser desligada: o produto fica só no ranking)
 * Salva tudo de uma vez no botão Salvar (não há salvamento automático).
 */
import { AlertCircle, ArrowLeft, Calculator, ExternalLink, ImageIcon, Plus, Save, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

import { SeletorMidia } from "@/components/SeletorMidia";
import { Alternador, AreaTexto, Badge, Botao, Campo, Entrada, Painel, Rotulo, Selecao } from "@/components/ui";
import { caminhoDaMidia } from "@/lib/site-config-cliente";
import { useBaseSite } from "@/lib/useDominio";
import type { ProdutoApi } from "@/lib/produtos";

type Produto = Omit<ProdutoApi, "slug" | "rankings">;
const linhas = (v: string[]) => v.join("\n");
const deLinhas = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);

function Linhas({ label, dica, valor, onChange, rows = 4 }: { label: string; dica: string; valor: string[]; onChange: (v: string[]) => void; rows?: number }) {
  // Texto cru: mantém a linha em branco enquanto se digita; a lista limpa vai para o produto.
  const [cru, setCru] = useState(linhas(valor));
  return (
    <Campo label={label} dica={dica}>
      <AreaTexto rows={rows} value={cru} onChange={(e) => { setCru(e.target.value); onChange(deLinhas(e.target.value)); }} />
    </Campo>
  );
}

export default function EditorProdutoPage() {
  const { id: slug } = useParams<{ id: string }>();
  const { data: sessao } = useSession();
  const papel = (sessao?.user as { papel?: string } | undefined)?.papel;
  const podeEditar = papel === "administrador" || papel === "editor";
  const { base: baseSite } = useBaseSite();

  const [p, setP] = useState<Produto | null>(null);
  const [rankings, setRankings] = useState<ProdutoApi["rankings"]>([]);
  const [categorias, setCategorias] = useState<{ slug: string; nome: string }[]>([]);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [mudou, setMudou] = useState(false);
  const [biblioteca, setBiblioteca] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const data = await (await fetch(`/api/produtos/${encodeURIComponent(slug)}`, { cache: "no-store" })).json();
        if (!data.ok) throw new Error(data.erro || "Produto não encontrado.");
        const { slug: _s, rankings: r, ...resto } = data.produto as ProdutoApi;
        setP(resto);
        setRankings(r);
      } catch (e) {
        setErro(e instanceof Error ? e.message : "Não consegui abrir o produto.");
      }
      try {
        const c = await (await fetch("/api/categorias", { cache: "no-store" })).json();
        if (c.ok) setCategorias((c.categorias as { slug: string; nome: string }[]).filter((x) => x.slug));
      } catch { /* sem categorias: o campo vira texto */ }
    })();
  }, [slug]);

  // Avisa antes de sair com alteração não salva
  useEffect(() => {
    const f = (e: BeforeUnloadEvent) => { if (mudou) e.preventDefault(); };
    window.addEventListener("beforeunload", f);
    return () => window.removeEventListener("beforeunload", f);
  }, [mudou]);

  if (erro && !p) {
    return (
      <div className="p-6">
        <p className="flex items-center gap-1.5 text-[12.5px] text-danger"><AlertCircle size={13} /> {erro}</p>
        <Link href="/produtos" className="mt-3 inline-block text-[12px] text-primary hover:underline">Voltar para a lista</Link>
      </div>
    );
  }
  if (!p) return <p className="p-6 text-[13px] text-ink-muted">Carregando o produto…</p>;

  const editar = (patch: Partial<Produto>) => { setP({ ...p, ...patch }); setMudou(true); setAviso(""); };
  const mediaCriterios = p.criterios.length ? Math.round((p.criterios.reduce((s, c) => s + (Number(c.nota) || 0), 0) / p.criterios.length) * 10) / 10 : null;

  const salvar = async () => {
    setSalvando(true);
    setErro("");
    try {
      const data = await (await fetch(`/api/produtos/${encodeURIComponent(slug)}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(p),
      })).json();
      if (!data.ok) throw new Error(data.erro || "Não consegui salvar.");
      const { slug: _s, rankings: r, ...resto } = data.produto as ProdutoApi;
      setP(resto);
      setRankings(r);
      setMudou(false);
      setAviso("Produto salvo. Ele entra no site na próxima atualização.");
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não consegui salvar.");
    } finally {
      setSalvando(false);
    }
  };

  const urlImagem = p.imagem ? (p.imagem.startsWith("http") || p.imagem.startsWith("/midia") ? p.imagem : `${baseSite ?? ""}${p.imagem}`) : "";

  return (
    <div className="flex flex-col">
      <div className="sticky top-[52px] z-10 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-6 py-3">
        <div className="min-w-0">
          <Link href="/produtos" className="inline-flex items-center gap-1 text-[11.5px] text-ink-muted hover:text-ink"><ArrowLeft size={11} /> Produtos</Link>
          <h1 className="truncate font-display text-[17px] font-semibold tracking-tight text-ink">{p.nome || "Produto"}</h1>
          <p className="font-mono text-[10.5px] text-ink-muted">/{slug}</p>
        </div>
        <div className="flex items-center gap-2">
          {aviso && <span className="text-[11.5px] text-success">{aviso}</span>}
          {mudou && !aviso && <span className="text-[11.5px] text-ink-muted">Alterações não salvas</span>}
          {baseSite && p.review && p.status !== "rascunho" && (
            <a href={`${baseSite}/${slug}`} target="_blank" rel="noopener noreferrer"><Botao tamanho="sm" variante="secundario"><ExternalLink size={12} /> Ver</Botao></a>
          )}
          {podeEditar && <Botao tamanho="sm" variante="primario" onClick={salvar} disabled={salvando}><Save size={12} /> {salvando ? "Salvando…" : "Salvar"}</Botao>}
        </div>
      </div>

      {erro && <p className="flex items-center gap-1.5 border-b border-line bg-danger/10 px-6 py-2 text-[12px] text-danger" role="alert"><AlertCircle size={12} /> {erro}</p>}

      <fieldset disabled={!podeEditar} className="grid gap-4 p-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <Painel>
            <h2 className="mb-3 text-[13px] font-semibold text-ink">Identificação</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <Campo label="Nome" obrigatorio className="sm:col-span-2"><Entrada value={p.nome} onChange={(e) => editar({ nome: e.target.value })} /></Campo>
              <Campo label="Marca"><Entrada value={p.marca} onChange={(e) => editar({ marca: e.target.value })} /></Campo>
              <Campo label="Categoria" dica="Página pilar onde o produto aparece.">
                {categorias.length > 0 ? (
                  <Selecao value={p.categoria} onChange={(e) => editar({ categoria: e.target.value })}>
                    <option value="">Sem categoria</option>
                    {categorias.map((c) => <option key={c.slug} value={c.slug}>{c.nome}</option>)}
                  </Selecao>
                ) : <Entrada value={p.categoria} onChange={(e) => editar({ categoria: e.target.value })} placeholder="slug da categoria" />}
              </Campo>
              <Campo label="Resumo (uma frase)" className="sm:col-span-2" dica="Aparece na tabela do ranking e no topo do bloco.">
                <AreaTexto rows={2} value={p.resumo} onChange={(e) => editar({ resumo: e.target.value })} />
              </Campo>
              <Campo label="Melhor para" className="sm:col-span-2"><Entrada value={p.melhorPara} onChange={(e) => editar({ melhorPara: e.target.value })} placeholder="Ex.: família de três a quatro pessoas" /></Campo>
            </div>
          </Painel>

          <Painel>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[13px] font-semibold text-ink">Nota e critérios</h2>
              {mediaCriterios !== null && (
                <Botao tamanho="sm" variante="fantasma" onClick={() => editar({ nota: mediaCriterios })}><Calculator size={11} /> Usar a média ({String(mediaCriterios).replace(".", ",")})</Botao>
              )}
            </div>
            <Campo label="Nota geral (0 a 10)" obrigatorio>
              <Entrada type="number" min={0} max={10} step={0.1} value={p.nota} onChange={(e) => editar({ nota: Number(e.target.value) })} className="max-w-[120px]" />
            </Campo>
            <div className="mt-3">
              <div className="mb-1 flex items-center justify-between">
                <Rotulo>Critérios</Rotulo>
                <Botao tamanho="sm" variante="fantasma" onClick={() => editar({ criterios: [...p.criterios, { nome: "", nota: 0, texto: "" }] })}><Plus size={11} /> Adicionar</Botao>
              </div>
              {p.criterios.length === 0 && <p className="rounded border border-dashed border-line px-3 py-3 text-center text-[11px] text-ink-muted">Sem critérios, a página de análise não mostra as barras de nota.</p>}
              <ul className="space-y-1.5">
                {p.criterios.map((c, i) => {
                  const mudar = (patch: Partial<typeof c>) => editar({ criterios: p.criterios.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
                  return (
                    <li key={i} className="grid grid-cols-[1fr_80px_24px] gap-1.5 rounded border border-line bg-surface p-2">
                      <Entrada value={c.nome} onChange={(e) => mudar({ nome: e.target.value })} placeholder="Critério (ex.: Capacidade)" className="h-7 py-0" />
                      <Entrada type="number" min={0} max={10} step={0.1} value={c.nota} onChange={(e) => mudar({ nota: Number(e.target.value) })} className="h-7 py-0" />
                      <button type="button" title="Remover" onClick={() => editar({ criterios: p.criterios.filter((_, j) => j !== i) })} className="text-ink-muted hover:text-danger"><Trash2 size={12} /></button>
                      <AreaTexto rows={1} value={c.texto} onChange={(e) => mudar({ texto: e.target.value })} placeholder="Por que essa nota (uma frase)" className="col-span-3" />
                    </li>
                  );
                })}
              </ul>
            </div>
          </Painel>

          <Painel>
            <h2 className="mb-3 text-[13px] font-semibold text-ink">Onde comprar</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <Campo label="Preço" dica="Como aparece na loja."><Entrada value={p.preco} onChange={(e) => editar({ preco: e.target.value })} placeholder="R$ 499,90" /></Campo>
              <Campo label="Loja"><Entrada value={p.loja} onChange={(e) => editar({ loja: e.target.value })} placeholder="Amazon" /></Campo>
              <Campo label="Link de afiliado" dica="Botão “Confira o preço”."><Entrada value={p.linkAfiliado} onChange={(e) => editar({ linkAfiliado: e.target.value })} placeholder="https://…" /></Campo>
            </div>
            <div className="mt-3">
              <div className="mb-1 flex items-center justify-between">
                <Rotulo>Outras lojas (opcional)</Rotulo>
                <Botao tamanho="sm" variante="fantasma" onClick={() => editar({ ofertas: [...p.ofertas, { loja: "", preco: "", link: "" }] })}><Plus size={11} /> Adicionar loja</Botao>
              </div>
              <ul className="space-y-1.5">
                {p.ofertas.map((o, i) => {
                  const mudar = (patch: Partial<typeof o>) => editar({ ofertas: p.ofertas.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
                  return (
                    <li key={i} className="grid grid-cols-[1fr_110px_2fr_24px] gap-1.5">
                      <Entrada value={o.loja} onChange={(e) => mudar({ loja: e.target.value })} placeholder="Loja" className="h-7 py-0" />
                      <Entrada value={o.preco} onChange={(e) => mudar({ preco: e.target.value })} placeholder="Preço" className="h-7 py-0" />
                      <Entrada value={o.link} onChange={(e) => mudar({ link: e.target.value })} placeholder="https://… (link de afiliado)" className="h-7 py-0" />
                      <button type="button" title="Remover" onClick={() => editar({ ofertas: p.ofertas.filter((_, j) => j !== i) })} className="text-ink-muted hover:text-danger"><Trash2 size={12} /></button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Painel>

          <Painel>
            <h2 className="mb-3 text-[13px] font-semibold text-ink">Destaques, prós e contras</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <Linhas label="Destaques" dica="Um por linha (3 a 5)." valor={p.destaques} onChange={(v) => editar({ destaques: v })} />
              <Linhas label="Prós" dica="Um por linha." valor={p.pros} onChange={(v) => editar({ pros: v })} />
              <Linhas label="Contras" dica="Um por linha. Todo produto tem algum." valor={p.contras} onChange={(v) => editar({ contras: v })} />
            </div>
          </Painel>

          <Painel>
            <div className="mb-1 flex items-center justify-between">
              <h2 className="text-[13px] font-semibold text-ink">Ficha técnica</h2>
              <Botao tamanho="sm" variante="fantasma" onClick={() => editar({ ficha: [...p.ficha, { rotulo: "", valor: "" }] })}><Plus size={11} /> Adicionar linha</Botao>
            </div>
            <p className="mb-2 text-[11px] text-ink-muted">Use o mesmo rótulo em todos os produtos do ranking (ex.: “Capacidade”) para a tabela comparativa alinhar as colunas.</p>
            <ul className="space-y-1.5">
              {p.ficha.map((f, i) => {
                const mudar = (patch: Partial<typeof f>) => editar({ ficha: p.ficha.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
                return (
                  <li key={i} className="grid grid-cols-[1fr_1fr_24px] gap-1.5">
                    <Entrada value={f.rotulo} onChange={(e) => mudar({ rotulo: e.target.value })} placeholder="Rótulo (ex.: Potência)" className="h-7 py-0" />
                    <Entrada value={f.valor} onChange={(e) => mudar({ valor: e.target.value })} placeholder="Valor (ex.: 1.500 W)" className="h-7 py-0" />
                    <button type="button" title="Remover" onClick={() => editar({ ficha: p.ficha.filter((_, j) => j !== i) })} className="text-ink-muted hover:text-danger"><Trash2 size={12} /></button>
                  </li>
                );
              })}
            </ul>
          </Painel>

          <Painel>
            <h2 className="mb-1 text-[13px] font-semibold text-ink">Descrição</h2>
            <p className="mb-2 text-[11px] text-ink-muted">3 a 4 parágrafos, separados por uma linha em branco. Aparece no bloco do ranking e abre a página de análise.</p>
            <AreaTexto rows={12} value={p.descricao} onChange={(e) => editar({ descricao: e.target.value })} />
          </Painel>
        </div>

        <div className="space-y-4">
          <Painel>
            <h2 className="mb-3 text-[13px] font-semibold text-ink">Situação</h2>
            <Selecao value={p.status === "rascunho" ? "rascunho" : "publicado"} onChange={(e) => editar({ status: e.target.value })}>
              <option value="publicado">Publicado</option>
              <option value="rascunho">Rascunho (fora do site)</option>
            </Selecao>
          </Painel>

          <Painel>
            <h2 className="mb-3 text-[13px] font-semibold text-ink">Foto</h2>
            <div className="mb-2 grid aspect-square place-items-center overflow-hidden rounded border border-line bg-surface">
              {urlImagem ? <img src={urlImagem} alt={p.imagemAlt} className="max-h-full w-auto object-contain p-3" /> : <ImageIcon size={28} className="text-ink-muted/50" />}
            </div>
            <Botao tamanho="sm" variante="secundario" onClick={() => setBiblioteca(true)}><ImageIcon size={12} /> Escolher da biblioteca</Botao>
            <Campo label="Endereço da foto" className="mt-2"><Entrada value={p.imagem} onChange={(e) => editar({ imagem: e.target.value })} placeholder="/midia/produto.jpg" /></Campo>
            <Campo label="Texto alternativo" className="mt-2"><Entrada value={p.imagemAlt} onChange={(e) => editar({ imagemAlt: e.target.value })} placeholder="Descreva a foto" /></Campo>
          </Painel>

          <Painel>
            <h2 className="mb-2 text-[13px] font-semibold text-ink">Página de análise</h2>
            <Alternador ativo={p.review} onChange={(v) => editar({ review: v })} label="Gerar página própria" descricao={`/${slug} com nota por critério, ficha e onde comprar.`} />
            {p.review && (
              <div className="mt-3 space-y-2">
                <Campo label="Título (H1)" dica="Vazio = “<nome>: análise completa”."><Entrada maxLength={70} value={p.titulo} onChange={(e) => editar({ titulo: e.target.value })} /></Campo>
                <Campo label="Meta description" dica="Até 165 caracteres."><AreaTexto rows={3} maxLength={165} value={p.metaDescription} onChange={(e) => editar({ metaDescription: e.target.value })} /></Campo>
              </div>
            )}
          </Painel>

          <Painel>
            <h2 className="mb-2 text-[13px] font-semibold text-ink">Rankings que usam</h2>
            {rankings.length === 0 ? <p className="text-[11.5px] text-ink-muted">Nenhum ainda. Adicione o produto a um ranking pelo editor do post.</p> : (
              <ul className="space-y-1">
                {rankings.map((r) => <li key={r.slug}><Link href={`/posts/${r.slug}`} className="text-[12px] text-primary hover:underline">{r.titulo}</Link></li>)}
              </ul>
            )}
            {p.status === "rascunho" && rankings.length > 0 && <p className="mt-2 text-[11px] text-danger">Em rascunho, o produto some desses rankings no site.</p>}
          </Painel>
          {p.nota === 0 && <Badge tom="aviso">Nota 0: preencha a nota antes de publicar</Badge>}
        </div>
      </fieldset>

      <SeletorMidia aberto={biblioteca} aoFechar={() => setBiblioteca(false)} selecionada={p.imagem}
        aoEscolher={(m) => { editar({ imagem: caminhoDaMidia(m.url), imagemAlt: p.imagemAlt || (m as { alt?: string }).alt || "" }); setBiblioteca(false); }} />
    </div>
  );
}
