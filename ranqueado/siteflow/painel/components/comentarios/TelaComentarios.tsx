"use client";
/**
 * Moderação dos comentários (Blog Discover). Duas abas:
 *  - Aguardando: comentários que chegaram pelo site. Aprovar (com resposta
 *    opcional da redação) ou recusar.
 *  - Aprovados: os que já estão nos artigos. Mudar a resposta ou tirar do artigo.
 * O comentário aprovado aparece no site na próxima atualização (botão
 * "Atualizar o site" no topo do painel).
 */
import { AlertCircle, Check, ExternalLink, MessageSquareReply, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { AreaTexto, Badge, Botao, Vazio } from "@/components/ui";
import { useBaseSite } from "@/lib/useDominio";
import type { Pendente, Publicado } from "@/lib/comentarios";

const dataBr = (iso: string) => {
  const d = new Date(iso.length === 10 ? iso + "T12:00:00" : iso);
  return isNaN(d.getTime()) ? iso : d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
};

export function TelaComentarios({ aba }: { aba: "aguardando" | "aprovados" }) {
  const { base: baseSite } = useBaseSite();
  const [pendentes, setPendentes] = useState<Pendente[]>([]);
  const [publicados, setPublicados] = useState<Publicado[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [respostas, setRespostas] = useState<Record<string, string>>({});
  const [ocupado, setOcupado] = useState("");

  const aplicar = (d: { pendentes: Pendente[]; publicados: Publicado[] }) => { setPendentes(d.pendentes); setPublicados(d.publicados); };

  useEffect(() => {
    void (async () => {
      try {
        const d = await (await fetch("/api/comentarios", { cache: "no-store" })).json();
        if (!d.ok) throw new Error(d.erro || "Não consegui ler os comentários.");
        aplicar(d);
      } catch (e) {
        setErro(e instanceof Error ? e.message : "Não consegui ler os comentários.");
      } finally {
        setCarregando(false);
      }
    })();
  }, []);

  const enviar = async (chave: string, corpo: Record<string, unknown>, msg: string) => {
    setOcupado(chave);
    setErro("");
    setAviso("");
    try {
      const d = await (await fetch("/api/comentarios", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) })).json();
      if (!d.ok) throw new Error(d.erro || "Não consegui gravar.");
      aplicar(d);
      setAviso(msg);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não consegui gravar.");
    } finally {
      setOcupado("");
    }
  };

  const linkArtigo = (slug: string) => (baseSite ? `${baseSite}/${slug}` : "");

  return (
    <div className="flex flex-col">
      <div className="border-b border-line px-6 py-4">
        <h1 className="font-display text-[18px] font-semibold tracking-tight text-ink">Comentários</h1>
        <p className="mt-0.5 text-[11.5px] text-ink-muted">Nada aparece no site sem passar por aqui. O aprovado entra no artigo na próxima atualização do site.</p>
        <div className="mt-3 flex gap-1">
          <Link href="/comentarios" className={`rounded px-3 py-1.5 text-[12px] font-medium ${aba === "aguardando" ? "bg-primary text-white" : "text-ink-muted hover:bg-secondary"}`}>
            Aguardando moderação {pendentes.length > 0 && <span className="ml-1 rounded-full bg-white/25 px-1.5">{pendentes.length}</span>}
          </Link>
          <Link href="/comentarios/aprovados" className={`rounded px-3 py-1.5 text-[12px] font-medium ${aba === "aprovados" ? "bg-primary text-white" : "text-ink-muted hover:bg-secondary"}`}>
            Aprovados ({publicados.length})
          </Link>
        </div>
      </div>

      {erro && <p className="flex items-center gap-1.5 border-b border-line bg-danger/10 px-6 py-2 text-[12px] text-danger" role="alert"><AlertCircle size={12} /> {erro}</p>}
      {aviso && <p className="border-b border-line bg-success/10 px-6 py-2 text-[12px] text-success" role="status">{aviso}</p>}

      <div className="mx-auto w-full max-w-4xl space-y-3 p-6">
        {carregando && <p className="text-[12.5px] text-ink-muted">Carregando…</p>}

        {!carregando && aba === "aguardando" && (pendentes.length === 0 ? (
          <Vazio icone={<Badge tom="sucesso">Em dia</Badge>} titulo="Nenhum comentário aguardando" descricao="Quando um leitor comentar num artigo, o comentário aparece aqui para você aprovar ou recusar." />
        ) : pendentes.map((c) => (
          <article key={c.id} className="rounded-[var(--radius)] border border-line bg-surface p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-[13px] font-semibold text-ink">{c.nome} <span className="font-normal text-ink-muted">· {c.email}</span></p>
              <p className="text-[11px] text-ink-muted">{dataBr(c.data)}</p>
            </div>
            <p className="mt-1 text-[11.5px] text-ink-muted">
              em{" "}
              {c.artigoExiste ? (
                <a href={linkArtigo(c.artigo)} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{c.tituloArtigo} <ExternalLink size={10} className="inline" /></a>
              ) : <span className="text-danger">{c.tituloArtigo} (artigo não encontrado)</span>}
            </p>
            <p className="mt-3 whitespace-pre-line text-[13px] leading-relaxed text-ink">{c.texto}</p>
            <AreaTexto rows={2} className="mt-3" placeholder="Resposta da redação (opcional). Aparece logo abaixo do comentário."
              value={respostas[c.id] ?? ""} onChange={(e) => setRespostas({ ...respostas, [c.id]: e.target.value })} />
            <div className="mt-3 flex gap-2">
              <Botao tamanho="sm" variante="primario" disabled={!!ocupado || !c.artigoExiste}
                onClick={() => enviar(c.id, { acao: "aprovar", id: c.id, resposta: respostas[c.id] ?? "" }, "Comentário aprovado. Ele entra no artigo na próxima atualização do site.")}>
                <Check size={12} /> Aprovar{respostas[c.id]?.trim() ? " e responder" : ""}
              </Botao>
              <Botao tamanho="sm" variante="perigo" disabled={!!ocupado}
                onClick={() => { if (confirm("Recusar este comentário? Ele não vai para o site.")) void enviar(c.id, { acao: "recusar", id: c.id }, "Comentário recusado."); }}>
                <X size={12} /> Recusar
              </Botao>
            </div>
          </article>
        )))}

        {!carregando && aba === "aprovados" && (publicados.length === 0 ? (
          <Vazio icone={<Badge tom="neutro">Aprovados</Badge>} titulo="Nenhum comentário publicado" descricao="Os comentários aprovados aparecem aqui, por artigo." />
        ) : publicados.map((c) => {
          const chave = `${c.artigo}#${c.indice}`;
          const resposta = respostas[chave] ?? c.resposta ?? "";
          return (
            <article key={chave} className="rounded-[var(--radius)] border border-line bg-surface p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-[13px] font-semibold text-ink">{c.nome}</p>
                <p className="text-[11px] text-ink-muted">{dataBr(c.data)}</p>
              </div>
              <p className="mt-1 text-[11.5px] text-ink-muted">em <Link href={`/posts/${c.artigo}`} className="text-primary hover:underline">{c.tituloArtigo}</Link></p>
              <p className="mt-3 whitespace-pre-line text-[13px] leading-relaxed text-ink">{c.texto}</p>
              <AreaTexto rows={2} className="mt-3" placeholder="Resposta da redação (vazio = sem resposta)"
                value={resposta} onChange={(e) => setRespostas({ ...respostas, [chave]: e.target.value })} />
              <div className="mt-3 flex gap-2">
                <Botao tamanho="sm" variante="secundario" disabled={!!ocupado || resposta === (c.resposta ?? "")}
                  onClick={() => enviar(chave, { acao: "responder", artigo: c.artigo, indice: c.indice, resposta }, "Resposta salva.")}>
                  <MessageSquareReply size={12} /> Salvar resposta
                </Botao>
                <Botao tamanho="sm" variante="perigo" disabled={!!ocupado}
                  onClick={() => { if (confirm("Tirar este comentário do artigo?")) void enviar(chave, { acao: "remover", artigo: c.artigo, indice: c.indice }, "Comentário tirado do artigo."); }}>
                  <Trash2 size={12} /> Tirar do artigo
                </Botao>
              </div>
            </article>
          );
        }))}
      </div>
    </div>
  );
}
