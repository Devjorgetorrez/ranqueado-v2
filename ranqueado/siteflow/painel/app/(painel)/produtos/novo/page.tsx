"use client";

/** Novo produto: pede só o nome, cria como rascunho e abre o formulário completo. */
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Botao, Campo, Entrada, Painel } from "@/components/ui";

export default function NovoProdutoPage() {
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [criando, setCriando] = useState(false);
  const [erro, setErro] = useState("");
  const valido = nome.trim().length >= 2;

  const criar = async () => {
    if (!valido || criando) return;
    setCriando(true);
    setErro("");
    try {
      const data = await (await fetch("/api/produtos", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nome }),
      })).json();
      if (!data.ok) throw new Error(data.erro || "Não consegui criar o produto.");
      router.push(`/produtos/${data.slug}`);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não consegui criar o produto.");
      setCriando(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl p-6">
      <Link href="/produtos" className="mb-4 inline-flex items-center gap-1 text-[12px] text-ink-muted hover:text-ink"><ArrowLeft size={12} /> Produtos</Link>
      <h1 className="mb-1 font-display text-[18px] font-semibold tracking-tight text-ink">Adicionar produto</h1>
      <p className="mb-4 text-[12px] text-ink-muted">O produto nasce como rascunho. Depois de preencher nota, preço e link de afiliado, mude para publicado.</p>
      <Painel>
        <Campo label="Nome do produto" obrigatorio dica="Como aparece no ranking. Ex.: Air Fryer Fritel Pro 5 L">
          <Entrada autoFocus value={nome} maxLength={120} onChange={(e) => setNome(e.target.value)} onKeyDown={(e) => e.key === "Enter" && criar()} />
        </Campo>
        {erro && <p className="mt-2 text-[12px] text-danger" role="alert">{erro}</p>}
        <div className="mt-3 flex justify-end">
          <Botao variante="primario" onClick={criar} disabled={!valido || criando}>{criando ? "Criando…" : "Criar e continuar"}</Botao>
        </div>
      </Painel>
    </div>
  );
}
