#!/usr/bin/env python3
"""
checar_padrao_seo.py — confere o PADRÃO DE SEO do Ranqueado em todas as páginas
do site já construído (dist/): ranking, review de produto e comparação "A vs B".

A palavra-chave de cada página vem do atributo data-kw do <h1> (os moldes do
layout gravam: kwPrimaria do ranking, kwPrimaria ou nome do produto na review,
"A vs B" na comparação). Página sem data-kw (home, categoria, páginas legais)
não entra. Página com noindex também não.

Regras (todas obrigatórias, iguais para ranking, review e comparação):
  1. palavra-chave no <title>
  2. palavra-chave na meta description
  3. palavra-chave no H1
  4. palavra-chave no 1º parágrafo (primeiro <p> de texto depois do H1)
  5. palavra-chave no 1º H2
  6. palavra-chave no último H2
  7. densidade da palavra-chave entre 0,5% e 1% do texto da página
     (ocorrências ÷ palavras do TEXTO CORRIDO × 100: parágrafos, listas e
     intertítulos; ficha técnica, tabelas, botões e links soltos não contam).
     Abaixo de 0,5% ou acima de
     1% vira AVISO na review/comparação (o texto delas é montado pelo molde e
     pelos dados) e ERRO no ranking (o texto é do redator).
  8. toda imagem do conteúdo com alt preenchido, e a foto principal com a
     palavra-chave no alt.
  Blog Discover (data-tipo="discover", layout Lume): as regras 1 a 7 viram AVISO,
  porque o modelo Discover não otimiza para palavra-chave; 8 e 9 continuam ERRO.
  9. TEXTO ORIGINAL: a página não pode repetir o texto de outra. Frase de 12
     palavras ou mais que aparece igual em 2 ou 3 páginas é cópia; se mais de
     20% das frases da página são cópia, é ERRO (ex.: review que repete o bloco
     do ranking). Frase que aparece em 4 páginas ou mais é do molde e não conta.
Comparação sem diferenciar maiúscula/minúscula nem acento.

Uso:
  python checar_padrao_seo.py --dist <site>/_astro/dist [--detalhe]
Saída: uma linha por página com problema e o resumo. Código 0 = sem erro, 1 = com erro.
"""
import argparse
import re
import sys
import unicodedata
from html.parser import HTMLParser
from pathlib import Path

IGNORAR = {"script", "style", "noscript", "svg", "template"}
FORA_DO_CONTEUDO = {"nav", "footer", "aside"}


def norm(t: str) -> str:
    t = unicodedata.normalize("NFD", t or "")
    t = "".join(c for c in t if unicodedata.category(c) != "Mn").lower()
    return re.sub(r"\s+", " ", t).strip()


class Pagina(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.title = ""
        self.meta = ""
        self.robots = ""
        self.kw = None
        self.tipo = ""
        self.h1 = ""
        self.h2 = []
        self.paragrafos_pos_h1 = []
        self.textos = []
        self.imgs = []
        self._pilha = []
        self._ignorar = 0
        self._fora = 0
        self._cap = None      # ("title"|"h1"|"h2"|"p", buffer)
        self._passou_h1 = False
        self._corrido = 0        # dentro de <p>/<li>/<h2>/<h3> de conteúdo
        self._ignorar_p = 0      # dentro de <p data-seo-ignorar> (aviso de afiliado)
        self.corrido = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in IGNORAR:
            self._ignorar += 1
            return
        if tag in FORA_DO_CONTEUDO or (tag == "div" and "cookie" in (a.get("class") or "") + (a.get("id") or "")):
            self._fora += 1
            self._pilha.append(("fora", tag))
            return
        if tag == "p" and "data-seo-ignorar" in a:
            self._ignorar_p += 1
            self._pilha.append(("ignorar_p", tag))
            return
        if tag in ("p", "li", "h2", "h3") and not self._fora and self._passou_h1:
            self._corrido += 1
            self._pilha.append(("corrido", tag))
        else:
            self._pilha.append(("ok", tag))
        if tag == "meta":
            n = (a.get("name") or "").lower()
            if n == "description":
                self.meta = a.get("content") or ""
            elif n == "robots":
                self.robots = a.get("content") or ""
        elif tag == "title":
            self._cap = ["title", []]
        elif tag == "h1":
            if a.get("data-kw"):
                self.kw = a["data-kw"]
            self.tipo = a.get("data-tipo") or ""
            self._cap = ["h1", []]
        elif tag == "h2" and not self._fora:
            self._cap = ["h2", []]
        elif tag == "p" and self._passou_h1 and not self._fora and self._cap is None:
            self._cap = ["p", []]
        elif tag == "img" and not self._fora:
            self.imgs.append((a.get("src") or "", a.get("alt")))

    def handle_endtag(self, tag):
        if tag in IGNORAR:
            self._ignorar = max(0, self._ignorar - 1)
            return
        if self._pilha:
            tipo, t = self._pilha.pop()
            if tipo == "fora":
                self._fora = max(0, self._fora - 1)
            elif tipo == "ignorar_p":
                self._ignorar_p = max(0, self._ignorar_p - 1)
                return
            elif tipo == "corrido":
                self._corrido = max(0, self._corrido - 1)
        if self._cap and tag == self._cap[0]:
            texto = re.sub(r"\s+", " ", "".join(self._cap[1])).strip()
            if tag == "title":
                self.title = texto
            elif tag == "h1":
                self.h1 = texto
                self._passou_h1 = True
            elif tag == "h2":
                self.h2.append(texto)
            elif tag == "p" and len(texto) >= 60:
                self.paragrafos_pos_h1.append(texto)
            self._cap = None

    def handle_data(self, data):
        if self._ignorar or self._ignorar_p:
            return
        if self._corrido:
            self.corrido.append(data)
        if self._cap:
            self._cap[1].append(data)
        if not self._fora and self._passou_h1 or (self._cap and self._cap[0] == "h1"):
            self.textos.append(data)


def checar(arquivo: Path):
    p = Pagina()
    p.feed(arquivo.read_text(encoding="utf-8", errors="replace"))
    if not p.kw or "noindex" in p.robots.lower():
        return None
    kw = norm(p.kw)
    tem = lambda t: kw in norm(t)
    erros, avisos = [], []
    if not tem(p.title):
        erros.append(f"title sem a palavra-chave ({p.title[:70]!r})")
    if not tem(p.meta):
        erros.append("meta description sem a palavra-chave")
    if not tem(p.h1):
        erros.append("H1 sem a palavra-chave")
    if not p.paragrafos_pos_h1 or not tem(p.paragrafos_pos_h1[0]):
        erros.append("1º parágrafo sem a palavra-chave")
    if not p.h2:
        erros.append("página sem H2")
    else:
        if not tem(p.h2[0]):
            erros.append(f"1º H2 sem a palavra-chave ({p.h2[0][:60]!r})")
        if not tem(p.h2[-1]):
            erros.append(f"último H2 sem a palavra-chave ({p.h2[-1][:60]!r})")
    texto = norm(" ".join(p.corrido))
    palavras = len(re.findall(r"\w+", texto))
    ocorr = texto.count(kw)
    dens = (ocorr / palavras * 100) if palavras else 0
    eh_ranking = "-vs-" not in arquivo.parent.name and len(p.h2) > 3 and ocorr and "analise completa" not in norm(p.h1)
    msg = f"densidade {dens:.2f}% ({ocorr} vezes em {palavras} palavras)"
    if not 0.5 <= dens <= 1.0:
        (erros if eh_ranking else avisos).append(msg + " — fora de 0,5% a 1%")
    sem_alt = [s for s, alt in p.imgs if not (alt or "").strip()]
    if sem_alt:
        erros.append(f"{len(sem_alt)} imagem(ns) sem alt")
    if p.imgs and not any(tem(alt or "") for _, alt in p.imgs):
        erros.append("nenhuma imagem com a palavra-chave no alt")
    # Blog Discover (layout Lume): o modelo não otimiza para palavra-chave (o
    # redator-discover proíbe densidade e FAQ). As regras de palavra-chave viram
    # AVISO; imagem sem alt e texto copiado continuam ERRO.
    if p.tipo == "discover":
        avisos = [e for e in erros if "alt" not in e or "palavra-chave" in e] + avisos
        erros = [e for e in erros if "alt" in e and "palavra-chave" not in e]
    frases = {f for f in re.split(r"(?<=[.!?])\s+", texto) if len(f.split()) >= 12}
    return {"kw": p.kw, "tipo": p.tipo, "erros": erros, "avisos": avisos, "dens": dens, "msg": msg, "frases": frases}


def main():
    ap = argparse.ArgumentParser(description="Confere o padrão de SEO do Ranqueado no site construído")
    ap.add_argument("--dist", required=True)
    ap.add_argument("--detalhe", action="store_true", help="mostra também os avisos e as páginas sem problema")
    a = ap.parse_args()
    dist = Path(a.dist)
    if not dist.is_dir():
        print(f"ERRO: pasta não encontrada: {dist}")
        sys.exit(1)
    total = com_erro = com_aviso = 0
    paginas = []
    for arq in sorted(dist.rglob("index.html")):
        r = checar(arq)
        if r is not None:
            paginas.append(("/" + arq.parent.relative_to(dist).as_posix().strip(".") + "/", r))
    # 9. texto repetido entre páginas
    onde = {}
    for rota, r in paginas:
        for f in r["frases"]:
            onde.setdefault(f, set()).add(rota)
    for rota, r in paginas:
        # O ranking é o texto de origem: quem copia dele (review, comparação) é que é cobrado.
        if r["tipo"] == "artigo":
            continue
        proprias = [f for f in r["frases"] if len(onde[f]) < 4]
        copiadas = [f for f in proprias if len(onde[f]) > 1]
        if proprias and len(copiadas) / len(proprias) > 0.20:
            outras = {}
            for f in copiadas:
                for o in onde[f] - {rota}:
                    outras[o] = outras.get(o, 0) + 1
            principal = max(outras, key=outras.get)
            r["erros"].append(f"texto repetido: {len(copiadas)} de {len(proprias)} frases iguais às de outra página "
                              f"(mais em {principal}) — o texto precisa ser original")
    for rota, r in paginas:
        total += 1
        if r["erros"]:
            com_erro += 1
            print(f"ERRO  {rota}  [{r['kw']}]")
            for e in r["erros"]:
                print(f"        - {e}")
        if r["avisos"]:
            com_aviso += 1
            if a.detalhe or r["erros"]:
                for e in r["avisos"]:
                    print(f"AVISO {rota}  - {e}")
        if a.detalhe and not r["erros"] and not r["avisos"]:
            print(f"OK    {rota}  ({r['msg']})")
    print(f"\n{total} páginas com palavra-chave · {com_erro} com erro · {com_aviso} com aviso de densidade")
    sys.exit(1 if com_erro else 0)


if __name__ == "__main__":
    main()
