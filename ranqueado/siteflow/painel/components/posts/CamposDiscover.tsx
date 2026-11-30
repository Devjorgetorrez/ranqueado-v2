"use client";
/**
 * Campos de revista do Blog Discover no editor de posts (layout Lume).
 * Só aparece quando o layout do site declara o recurso `discover`
 * (lib/recursos.ts). Cada campo vira uma parte visível do artigo:
 *   Linha fina        -> texto abaixo do título
 *   Resposta rápida   -> caixa no topo, logo depois da foto
 *   Referências       -> "Referências do artigo", no fim
 *   Assuntos (tags)   -> #tags no fim do artigo e keywords no JSON-LD
 */
import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { AreaTexto, Botao, Campo, Entrada, PainelRecolhivel, Rotulo } from "@/components/ui";
import type { Post } from "@/mock/types";

interface Props {
  post: Post;
  editar: (patch: Partial<Post>) => void;
}

export function CamposDiscover({ post, editar }: Props) {
  const rr = post.respostaRapida ?? { pergunta: "", resposta: "" };
  const refs = post.fontes ?? [];
  // Texto cru das tags: mantém a vírgula enquanto se digita; a lista limpa vai ao servidor.
  const [tagsTexto, setTagsTexto] = useState((post.tags ?? []).join(", "));
  useEffect(() => setTagsTexto((post.tags ?? []).join(", ")), [post.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const rrIncompleta = (rr.pergunta.trim() !== "") !== (rr.resposta.trim() !== "");
  const refsIncompletas = refs.filter((r) => !r.titulo.trim() || !r.url.trim()).length;

  return (
    <PainelRecolhivel titulo="Revista (Discover)" inicialAberto>
      <div className="space-y-4">
        <Campo label="Linha fina" dica="Uma frase abaixo do título que completa a promessa. Aparece também no feed.">
          <AreaTexto
            rows={2}
            maxLength={220}
            value={post.subtitulo ?? ""}
            onChange={(e) => editar({ subtitulo: e.target.value })}
            placeholder="Ex.: Temperatura, luz e horário do banho mudam mais o sono do que o ventilador."
          />
        </Campo>

        <div>
          <Rotulo>Resposta rápida</Rotulo>
          <p className="mb-1.5 text-[10.5px] text-ink-muted">A pergunta que o leitor fez ao Google e a resposta direta, em 2 ou 3 frases.</p>
          <Entrada
            value={rr.pergunta}
            onChange={(e) => editar({ respostaRapida: { ...rr, pergunta: e.target.value } })}
            placeholder="Pergunta"
            className="mb-1 h-7 py-0"
          />
          <AreaTexto
            rows={3}
            value={rr.resposta}
            onChange={(e) => editar({ respostaRapida: { ...rr, resposta: e.target.value } })}
            placeholder="Resposta"
          />
          {rrIncompleta && <p className="mt-1 text-[10.5px] text-danger" role="status">Só vai para o site com pergunta e resposta preenchidas.</p>}
        </div>

        <Campo label="Assuntos (tags)" dica="Separe por vírgula. Ex.: sono, calor, rotina">
          <Entrada
            value={tagsTexto}
            onChange={(e) => {
              setTagsTexto(e.target.value);
              editar({ tags: e.target.value.split(",").map((t) => t.trim()).filter(Boolean) });
            }}
            placeholder="sono, calor, rotina"
          />
        </Campo>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <Rotulo>Referências do artigo</Rotulo>
            <Botao
              tamanho="sm"
              variante="fantasma"
              onClick={() => editar({ fontes: [...refs, { id: `r${Date.now()}`, titulo: "", url: "", fonte: "" }] })}
            >
              <Plus size={11} /> Adicionar
            </Botao>
          </div>
          {refs.length === 0 ? (
            <p className="rounded-[var(--radius)] border border-dashed border-line px-3 py-3 text-center text-[11px] text-ink-muted">
              Nenhuma referência. Todo número, estudo ou regra citada no texto deve ter a fonte aqui.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {refs.map((r, i) => {
                const mudar = (campo: "titulo" | "url" | "fonte", valor: string) =>
                  editar({ fontes: refs.map((x) => (x.id === r.id ? { ...x, [campo]: valor } : x)) });
                return (
                  <li key={r.id} className="rounded-[var(--radius)] border border-line bg-surface p-2">
                    <div className="mb-1 flex items-center justify-between">
                      <span className="font-mono text-[10px] text-ink-muted">{String(i + 1).padStart(2, "0")}</span>
                      <button
                        type="button"
                        title="Remover"
                        onClick={() => editar({ fontes: refs.filter((x) => x.id !== r.id) })}
                        className="text-ink-muted transition-colors hover:text-danger"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                    <Entrada value={r.titulo} onChange={(e) => mudar("titulo", e.target.value)} placeholder="Título do documento ou estudo" className="mb-1 h-7 py-0" />
                    <Entrada value={r.url} onChange={(e) => mudar("url", e.target.value)} placeholder="https://…" className="mb-1 h-7 py-0" />
                    <Entrada value={r.fonte ?? ""} onChange={(e) => mudar("fonte", e.target.value)} placeholder="Quem publicou (opcional)" className="h-7 py-0" />
                  </li>
                );
              })}
            </ul>
          )}
          {refsIncompletas > 0 && (
            <p className="mt-1 text-[10.5px] text-danger" role="status">
              {refsIncompletas === 1 ? "1 referência está incompleta" : `${refsIncompletas} referências estão incompletas`}: só vai para o site com título e endereço.
            </p>
          )}
        </div>
      </div>
    </PainelRecolhivel>
  );
}
