#!/usr/bin/env python3
"""
checker_discover.py — Verificacao tecnica do conteudo Blog Discover.

O Discover quebra as regras dos modelos SEO, entao tem checker proprio:
  - NAO tem FAQ (termina com fecho emocional)
  - NAO usa densidade de palavra-chave (e tendencia/angulo editorial)
  - NAO usa answer-first (e narrativo)
  - ZERO emojis (regra absoluta)
  - Imagem 1344x896 (diferente dos 1250x650 dos outros)
  - Titulo que gera curiosidade (interesse humano)

O script MEDE (binario). Nao julga qualidade editorial — isso e do reviewer.
As regras de O QUE verificar vivem no agente checker-discover.md.

Uso:
    python3 checker_discover.py --arquivo materia.md --formato texto

Exit code 0 = pass, 1 = fail.
"""

import argparse
import json
import re
import sys


def ler_arquivo(caminho):
    with open(caminho, "r", encoding="utf-8") as f:
        return f.read()


def extrair_headings(texto):
    headings = []
    for linha in texto.splitlines():
        m = re.match(r"^(#{1,6})\s+(.*)", linha.strip())
        if m:
            headings.append((len(m.group(1)), m.group(2).strip()))
            continue
        for hm in re.finditer(r"<h([1-6])[^>]*>(.*?)</h\1>", linha, re.IGNORECASE | re.DOTALL):
            headings.append((int(hm.group(1)), re.sub(r"<[^>]+>", "", hm.group(2)).strip()))
    return headings


def texto_visivel(texto):
    sem_html = re.sub(r"<[^>]+>", " ", texto)
    sem_md = re.sub(r"[#>*_`\-\|]", " ", sem_html)
    return re.sub(r"\s+", " ", sem_md).strip()


# deteccao de emoji: faixas unicode comuns de emoji/simbolos pictograficos
EMOJI_RE = re.compile(
    "[" 
    "\U0001F300-\U0001FAFF"  # simbolos & pictogramas, emoticons estendidos
    "\U00002600-\U000027BF"  # simbolos diversos & dingbats
    "\U0001F1E6-\U0001F1FF"  # bandeiras
    "\U00002B00-\U00002BFF"  # setas/estrelas decorativas
    "\U0000FE00-\U0000FE0F"  # seletores de variacao (emoji)
    "]",
    flags=re.UNICODE,
)


def checar_discover(texto):
    itens = []
    headings = extrair_headings(texto)
    h1s = [t for (n, t) in headings if n == 1]
    h2s = [t for (n, t) in headings if n == 2]
    visivel = texto_visivel(texto)

    # ---- H1 unico ----
    itens.append(("H1 unico", len(h1s) == 1, True, f"{len(h1s)} H1"))

    # ---- ZERO emojis (regra absoluta do Discover) ----
    emojis = EMOJI_RE.findall(texto)
    itens.append(("ZERO emojis", len(emojis) == 0, True,
                  "nenhum emoji" if not emojis else f"{len(emojis)} emoji(s) encontrado(s): {' '.join(emojis[:5])}"))

    # ---- NAO deve ter FAQ (Discover termina com fecho emocional) ----
    tem_faq = any(p in t.lower() for t in h2s
                  for p in ("pergunta frequente", "perguntas frequente", "faq",
                            "duvidas frequentes", "dúvidas frequentes",
                            "duvida frequente", "dúvida frequente"))
    itens.append(("Sem FAQ (Discover usa fecho emocional)", not tem_faq, True,
                  "ok" if not tem_faq else "Discover NAO deve ter FAQ"))

    # ---- 3 a 6 H2s (estrutura enxuta do Discover) ----
    itens.append(("Entre 3 e 6 H2", 3 <= len(h2s) <= 6, False,
                  f"{len(h2s)} H2"))

    # ---- Imagem 1344x896 ----
    tem_dimensao = bool(re.search(r"1344\s*[x×]\s*896", texto))
    tem_imagem = bool(re.search(r"!\[.*?\]\(|<img\s", texto, re.IGNORECASE))
    if tem_imagem:
        itens.append(("Imagem 1344x896", tem_dimensao, False,
                      "dimensao 1344x896 indicada" if tem_dimensao
                      else "confirmar dimensao 1344x896 da imagem"))

    # ---- Imagem com alt text ----
    imgs_md = re.findall(r"!\[(.*?)\]\(", texto)
    imgs_html = re.findall(r"<img\s[^>]*>", texto, re.IGNORECASE)
    alt_vazio = sum(1 for a in imgs_md if not a.strip())
    alt_vazio += sum(1 for tag in imgs_html
                     if not re.search(r'alt\s*=\s*["\'][^"\']+["\']', tag, re.IGNORECASE))
    total_imgs = len(imgs_md) + len(imgs_html)
    if total_imgs:
        itens.append(("Imagem com alt text", alt_vazio == 0, True,
                      f"{alt_vazio} de {total_imgs} sem alt"))

    # ---- Titulo com gatilho de curiosidade (heuristica) ----
    if h1s:
        titulo = h1s[0].lower()
        gatilhos = ["por que", "porque", "como", "o que", "veja", "descubra",
                    "segredo", "ninguem", "ninguém", "voce", "você", "isso",
                    "surpreend", "?", "nunca", "agora", "tend"]
        tem_gatilho = any(g in titulo for g in gatilhos)
        itens.append(("Titulo com apelo de curiosidade", tem_gatilho, False,
                      "ok" if tem_gatilho else "titulo pode ganhar mais curiosidade (Discover)"))

    # ---- NAO deve ter answer-first robotico / densidade ----
    # heuristica leve: Discover nao precisa de KW repetida; nao checamos densidade.
    # Apenas sinalizamos que o estilo deve ser narrativo (informativo, nao verificavel por regex).

    # ---- Fecho emocional (ultimo bloco nao pode ser tabela/lista seca) ----
    ultimo_par = ""
    blocos = [b.strip() for b in texto.split("\n\n") if b.strip()]
    if blocos:
        ultimo_par = texto_visivel(blocos[-1])
    fecho_ok = len(ultimo_par.split()) >= 15  # fecho com substancia, nao item solto
    itens.append(("Fecho final com substancia (emocional)", fecho_ok, False,
                  f"{len(ultimo_par.split())} palavras no bloco final"))

    return itens


def montar_resultado(itens):
    criticos = [i for i in itens if i[2] and not i[1]]
    return len(criticos) == 0, criticos


def saida_texto(itens):
    passou, criticos = montar_resultado(itens)
    linhas = [f"CHECKER DISCOVER: {'pass' if passou else 'fail'}", ""]
    for nome, ok, critico, detalhe in itens:
        marca = "OK " if ok else "XX"
        tag = "[critico]" if critico else "[recom.] "
        linhas.append(f"  {marca} {tag} {nome} — {detalhe}")
    if criticos:
        linhas.append("")
        linhas.append("Itens criticos reprovados (devolver ao agente Discover):")
        for nome, _, _, detalhe in criticos:
            linhas.append(f"  - {nome}: {detalhe}")
    linhas.append("")
    linhas.append("Acao: " + ("liberar para o ranqueado-reviewer" if passou
                              else "devolver ao agente Discover para corrigir"))
    return "\n".join(linhas)


def saida_json(itens):
    passou, criticos = montar_resultado(itens)
    return json.dumps({
        "checker": "pass" if passou else "fail",
        "modelo": "discover",
        "itens": [{"nome": n, "passou": ok, "critico": c, "detalhe": d}
                  for (n, ok, c, d) in itens],
        "criticos_reprovados": [n for (n, _, _, _) in criticos],
        "acao": "liberar_reviewer" if passou else "devolver_discover",
    }, ensure_ascii=False, indent=2)


def main():
    p = argparse.ArgumentParser(description="Checker tecnico do Blog Discover")
    p.add_argument("--arquivo", required=True, help="caminho da materia (.md ou .html)")
    p.add_argument("--formato", default="texto", choices=["texto", "json"])
    args = p.parse_args()

    texto = ler_arquivo(args.arquivo)
    itens = checar_discover(texto)

    if args.formato == "json":
        print(saida_json(itens))
    else:
        print(saida_texto(itens))

    passou, _ = montar_resultado(itens)
    sys.exit(0 if passou else 1)


if __name__ == "__main__":
    main()
