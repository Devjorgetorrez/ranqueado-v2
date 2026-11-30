#!/usr/bin/env python3
"""
validar_dados_estruturados.py — confere o JSON-LD e o básico de SEO técnico
de um site do SiteFlow JÁ CONSTRUÍDO (pasta dist/ do `astro build`).

Vale para qualquer layout (SEO local do Link Flow ou Blog FDF do Ranqueado).
Não chama a internet: lê os .html gerados e aplica as regras que o Google
documenta para os tipos que o SiteFlow usa.

Uso:
  python scripts/validar_dados_estruturados.py --dist <pasta>/dist
  python scripts/validar_dados_estruturados.py --dist <pasta>/dist --detalhe   (lista também os avisos)

Saída: um bloco por página com problema. Exit 1 se houver ERRO (o que tira
a página do resultado rico ou quebra o dado); AVISO não reprova.

O que confere:
  - JSON-LD válido, todo nó com @type, nenhum @id repetido com conteúdo diferente
  - referência {"@id": ...} aponta para um nó que existe na própria página
  - url / image / logo / item / sameAs / primaryImageOfPage absolutos (http/https)
  - Product: name + (review | aggregateRating | offers); Review: reviewRating + author;
    Rating dentro de worstRating..bestRating; Offer com price numérico + priceCurrency
  - Article / BlogPosting: headline (até 110), image, author, datePublished
  - BreadcrumbList: posições 1..n em ordem, item absoluto
  - FAQPage: Question com acceptedAnswer.text
  - Página: 1 <h1>, <link rel=canonical> absoluto, <title> e meta description
"""
import argparse
import html
import json
import re
import sys
from pathlib import Path

CAMPOS_URL = {"url", "image", "logo", "item", "sameAs", "primaryImageOfPage", "contentUrl", "thumbnailUrl"}
RE_LD = re.compile(r'<script[^>]+type="application/ld\+json"[^>]*>(.*?)</script>', re.S | re.I)
RE_H1 = re.compile(r"<h1[\s>]", re.I)
RE_CANON = re.compile(r'<link[^>]+rel="canonical"[^>]+href="([^"]*)"', re.I)
RE_TITLE = re.compile(r"<title>(.*?)</title>", re.S | re.I)
RE_DESC = re.compile(r'<meta[^>]+name="description"[^>]+content="([^"]*)"', re.I)
RE_NOINDEX = re.compile(r'<meta[^>]+name="robots"[^>]+content="[^"]*noindex', re.I)


def tipos(no):
    t = no.get("@type")
    return set(t if isinstance(t, list) else [t]) if t else set()


def absoluta(v):
    return isinstance(v, str) and re.match(r"^https?://", v)


def percorrer(no, caminho, visita):
    """Visita todo dicionário do JSON-LD, com o caminho até ele."""
    if isinstance(no, dict):
        visita(no, caminho)
        for k, v in no.items():
            percorrer(v, f"{caminho}.{k}", visita)
    elif isinstance(no, list):
        for i, v in enumerate(no):
            percorrer(v, f"{caminho}[{i}]", visita)


def checar_pagina(arq, raiz):
    erros, avisos = [], []
    texto = arq.read_text(encoding="utf-8", errors="replace")
    rel = "/" + str(arq.relative_to(raiz)).replace("\\", "/").replace("index.html", "")

    # ── SEO básico da página ──
    n_h1 = len(RE_H1.findall(texto))
    if n_h1 != 1:
        erros.append(f"{n_h1} <h1> na página (precisa ser exatamente 1)")
    canon = RE_CANON.search(texto)
    if not canon:
        erros.append("sem <link rel=canonical>")
    elif not absoluta(canon.group(1)):
        erros.append(f"canonical não é absoluto: {canon.group(1)}")
    titulo = RE_TITLE.search(texto)
    if not titulo or not titulo.group(1).strip():
        erros.append("sem <title>")
    elif len(html.unescape(titulo.group(1)).strip()) > 70:
        avisos.append(f"<title> com {len(html.unescape(titulo.group(1)).strip())} caracteres (o Google corta perto de 60-70)")
    desc = RE_DESC.search(texto)
    if not desc or not desc.group(1).strip():
        avisos.append("sem meta description")

    # ── JSON-LD ──
    blocos = RE_LD.findall(texto)
    if not blocos:
        erros.append("página sem JSON-LD")
        return rel, erros, avisos

    nos, refs = {}, []
    for bruto in blocos:
        try:
            dado = json.loads(html.unescape(bruto) if "&quot;" in bruto else bruto)
        except json.JSONDecodeError as e:
            erros.append(f"JSON-LD inválido: {e}")
            continue

        def visita(no, caminho):
            chaves = set(no.keys()) - {"@context"}
            if chaves == {"@id"}:
                refs.append((no["@id"], caminho))
                return
            if "@id" in no and "@type" in no:
                anterior = nos.get(no["@id"])
                if anterior is not None and anterior != no:
                    avisos.append(f"@id repetido com conteúdo diferente: {no['@id']}")
                nos[no["@id"]] = no
            if "@type" not in no and not caminho.endswith("@graph") and "@graph" not in no:
                # nós internos como {"@type": ...} são a regra; dicionário solto sem tipo é suspeito
                if not any(k.startswith("@") for k in no):
                    avisos.append(f"objeto sem @type em {caminho}")
            for campo in CAMPOS_URL & set(no.keys()):
                valores = no[campo] if isinstance(no[campo], list) else [no[campo]]
                for v in valores:
                    if isinstance(v, str) and not absoluta(v):
                        erros.append(f"{campo} não é URL absoluta em {caminho}: {v}")

            t = tipos(no)
            if "Product" in t:
                if not no.get("name"):
                    erros.append(f"Product sem name em {caminho}")
                if not any(k in no for k in ("review", "aggregateRating", "offers")):
                    erros.append(f"Product sem review, aggregateRating ou offers em {caminho}")
                if "image" not in no:
                    avisos.append(f"Product sem image em {caminho} ({no.get('name')})")
            if "Review" in t:
                if "reviewRating" not in no:
                    erros.append(f"Review sem reviewRating em {caminho}")
                if "author" not in no:
                    erros.append(f"Review sem author em {caminho}")
            if "Rating" in t:
                try:
                    v = float(no.get("ratingValue"))
                    alto = float(no.get("bestRating", 5))
                    baixo = float(no.get("worstRating", 1))
                    if not (baixo <= v <= alto):
                        erros.append(f"ratingValue {v} fora de {baixo}..{alto} em {caminho}")
                except (TypeError, ValueError):
                    erros.append(f"Rating com valor inválido em {caminho}")
            if "Offer" in t:
                if "price" in no:
                    if not re.match(r"^\d+(\.\d+)?$", str(no["price"])):
                        erros.append(f"Offer.price não numérico em {caminho}: {no['price']}")
                    if not no.get("priceCurrency"):
                        erros.append(f"Offer com price sem priceCurrency em {caminho}")
                else:
                    avisos.append(f"Offer sem price em {caminho}")
            if t & {"Article", "BlogPosting", "NewsArticle"}:
                for campo in ("headline", "author", "datePublished"):
                    if not no.get(campo):
                        erros.append(f"{'/'.join(sorted(t))} sem {campo} em {caminho}")
                if not no.get("image"):
                    avisos.append(f"{'/'.join(sorted(t))} sem image em {caminho} (exigida para resultado rico)")
                if len(str(no.get("headline", ""))) > 110:
                    avisos.append(f"headline com mais de 110 caracteres em {caminho}")
            if "BreadcrumbList" in t:
                itens = no.get("itemListElement", [])
                posicoes = [i.get("position") for i in itens]
                if posicoes != list(range(1, len(itens) + 1)):
                    erros.append(f"BreadcrumbList com posições fora de ordem: {posicoes}")
                for i in itens:
                    if i is not itens[-1] and not absoluta(i.get("item")):
                        erros.append(f"BreadcrumbList item sem URL absoluta: {i.get('name')}")
            if "FAQPage" in t:
                for q in no.get("mainEntity", []):
                    if not (q.get("acceptedAnswer") or {}).get("text"):
                        erros.append(f"FAQPage com pergunta sem resposta: {q.get('name')}")

        percorrer(dado, "$", visita)

    for alvo, caminho in refs:
        if alvo not in nos:
            erros.append(f"referência @id sem nó na página: {alvo} (em {caminho})")

    return rel, erros, avisos


def main():
    ap = argparse.ArgumentParser(description="Valida JSON-LD e SEO básico de um dist/ do SiteFlow")
    ap.add_argument("--dist", required=True)
    ap.add_argument("--detalhe", action="store_true", help="mostra também os avisos")
    args = ap.parse_args()

    raiz = Path(args.dist)
    if not raiz.is_dir():
        print(f"ERRO: pasta não encontrada: {raiz}")
        sys.exit(2)

    paginas = sorted(p for p in raiz.rglob("*.html") if "404" not in p.name)
    total_erros = total_avisos = 0
    for arq in paginas:
        texto = arq.read_text(encoding="utf-8", errors="replace")
        if RE_NOINDEX.search(texto) and not RE_LD.search(texto):
            continue
        rel, erros, avisos = checar_pagina(arq, raiz)
        total_erros += len(erros)
        total_avisos += len(avisos)
        if erros or (args.detalhe and avisos):
            print(f"\n{rel}")
            for e in erros:
                print(f"  ERRO  {e}")
            if args.detalhe:
                for a in avisos:
                    print(f"  aviso {a}")

    print(f"\n{len(paginas)} páginas · {total_erros} erro(s) · {total_avisos} aviso(s)")
    sys.exit(1 if total_erros else 0)


if __name__ == "__main__":
    main()
