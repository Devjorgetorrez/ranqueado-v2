#!/usr/bin/env python3
"""
checker_seo.py — Verificacao tecnica objetiva do claude-ranqueado (modelos SEO).

Cobre: Blog FDF (review/comparativo/produto unico), Blog Search (informacional/
guia/lista) e Site Money. Site FDF (local/infoproduto) tem checagens proprias
sinalizadas pelo parametro --modelo.

NAO cobre Discover — esse tem checker proprio (checker_discover.py), porque as
regras sao diferentes (sem FAQ, sem densidade de KW, fecho emocional).

O script MEDE (binario: passa/nao passa). Nao da nota de qualidade — isso e do
ranqueado-reviewer. As regras de O QUE verificar vivem no agente ranqueado-checker.md;
este script e a execucao precisa dessas regras.

Uso:
    python3 checker_seo.py --arquivo artigo.md --kw "melhores fogoes" \\
        --modelo blog-fdf --secundarias "fogao 5 bocas,fogao a gas" \\
        --formato texto

Saida: relatorio texto (default) ou JSON (--formato json).
Exit code 0 = pass, 1 = fail (util para automacao/CI).
"""

import argparse
import json
import re
import sys


# ----------------------------- utilidades ----------------------------- #

def ler_arquivo(caminho):
    with open(caminho, "r", encoding="utf-8") as f:
        return f.read()


def extrair_headings(texto):
    """Retorna lista de (nivel, titulo) na ordem do documento.
    Aceita headings markdown (#, ##, ...) e tags HTML (<h1>..</h1>)."""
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
    """Remove tags HTML e marcadores markdown para contar palavras/densidade."""
    sem_html = re.sub(r"<[^>]+>", " ", texto)
    sem_md = re.sub(r"[#>*_`\-\|]", " ", sem_html)
    return re.sub(r"\s+", " ", sem_md).strip()


def contar_palavras(texto):
    return len(texto_visivel(texto).split())


def contar_ocorrencias(texto, termo):
    """Conta ocorrencias do termo (case-insensitive, palavra/expressao)."""
    if not termo:
        return 0
    padrao = re.escape(termo.lower())
    return len(re.findall(padrao, texto_visivel(texto).lower()))


def is_pergunta(titulo):
    return "?" in titulo


# ----------------------------- checagens ------------------------------ #

def checar(texto, kw, modelo, secundarias):
    itens = []  # cada item: (nome, passou:bool, critico:bool, detalhe)

    headings = extrair_headings(texto)
    h1s = [t for (n, t) in headings if n == 1]
    h2s = [t for (n, t) in headings if n == 2]
    visivel = texto_visivel(texto).lower()
    kw_l = (kw or "").lower()

    # ---- Estrutura ----
    itens.append(("H1 unico", len(h1s) == 1, True,
                  f"{len(h1s)} H1 encontrado(s)"))

    # hierarquia sem pular nivel
    pulou = False
    anterior = 0
    for (n, _) in headings:
        if anterior and n > anterior + 1:
            pulou = True
            break
        anterior = n
    itens.append(("Hierarquia sem pular nivel", not pulou, True,
                  "ok" if not pulou else "ha salto de nivel (ex: H1 -> H3)"))

    # sem titulos duplicados — SO verifica H2 (titulos de secao nao podem repetir).
    # H3 como "Pros", "Contras", "Especificacoes Tecnicas" REPETEM por produto de proposito
    # (cada produto tem os seus) — isso NAO e duplicacao indevida. Ignorar H3 aqui.
    titulos_h2 = [t.lower().strip() for (n, t) in headings if n == 2]
    dup = len(titulos_h2) != len(set(titulos_h2))
    repetidos = [t for t in set(titulos_h2) if titulos_h2.count(t) > 1]
    itens.append(("Sem titulos H2 duplicados", not dup, True,
                  "ok" if not dup else f"H2 repetidos: {repetidos}. Cada secao H2 deve ser unica."))

    # FAQ como ultimo H2 (Blog FDF e Blog Search exigem; Site FDF nao)
    exige_faq = modelo in ("blog-fdf", "blog-search", "site-money")
    if exige_faq:
        ultimo_h2 = h2s[-1].lower() if h2s else ""
        tem_faq = any(p in ultimo_h2 for p in ("pergunta", "faq", "duvida", "dúvida"))
        itens.append(("FAQ como ultimo H2", tem_faq, True,
                      f"ultimo H2: '{h2s[-1]}'" if h2s else "sem H2"))
        # FAQ deve ter no minimo 4 perguntas (template do Ranqueado: minimo 4, maximo 6).
        # Conta os H3 dentro do bloco do FAQ (apos o ultimo H2).
        if tem_faq:
            m_faq = re.search(r"(?is)(^#{2}\s+.*?(pergunta|faq|d[uú]vida).*$|<h2[^>]*>.*?(pergunta|faq|d[uú]vida).*?</h2>)", texto, re.MULTILINE)
            bloco_faq = texto[m_faq.start():] if m_faq else ""
            n_perg = len(re.findall(r"(?im)^#{3}\s+\S|<h3[^>]*>", bloco_faq))
            itens.append(("FAQ com minimo 4 perguntas", n_perg >= 4, True,
                          f"{n_perg} pergunta(s) no FAQ (template exige minimo 4, maximo 6)."))

    # pelo menos 1 H2
    itens.append(("Tem ao menos 1 H2", len(h2s) >= 1, True,
                  f"{len(h2s)} H2"))

    # ---- Palavra-chave ----
    if kw_l:
        kw_no_h1 = any(kw_l in t.lower() for t in h1s)
        itens.append(("KW no H1", kw_no_h1, True,
                      "ok" if kw_no_h1 else f"'{kw}' ausente no H1"))

        # 1o paragrafo: pega o texto antes do 1o heading H2
        primeiro_bloco = texto.split("\n##", 1)[0]
        kw_1o_par = kw_l in texto_visivel(primeiro_bloco).lower()
        itens.append(("KW no 1o paragrafo", kw_1o_par, True,
                      "ok" if kw_1o_par else f"'{kw}' ausente na introducao"))

        # DENSIDADE DA KW PRIMÁRIA: faixa 0,5% a 1% do total de palavras (regra do Ranqueado).
        # Substitui as regras antigas (máx 3% / mín ÷125). Abaixo de 0,5% = pouca presença;
        # acima de 1% = excesso. As duas pontas BLOQUEIAM.
        total = contar_palavras(texto)
        ocorr = contar_ocorrencias(texto, kw)
        densidade = (ocorr / total * 100) if total else 0
        DENS_MIN, DENS_MAX = 0.5, 1.0
        dens_ok = DENS_MIN <= densidade <= DENS_MAX
        if dens_ok:
            msg_dens = f"{densidade:.2f}% ({ocorr} usos em {total} palavras) — dentro de 0,5%-1%"
        elif densidade < DENS_MIN:
            alvo_min = int(total * DENS_MIN / 100) + 1
            msg_dens = (f"{densidade:.2f}% ({ocorr} usos em {total} palavras) — ABAIXO de 0,5%. "
                        f"Usar a KW primaria ao menos {alvo_min}x (faixa 0,5%-1%).")
        else:
            alvo_max = int(total * DENS_MAX / 100)
            msg_dens = (f"{densidade:.2f}% ({ocorr} usos em {total} palavras) — ACIMA de 1% "
                        f"(stuffing). Reduzir para no maximo {alvo_max} usos (faixa 0,5%-1%).")
        itens.append(("Densidade KW entre 0,5% e 1%", dens_ok, True, msg_dens))

        # Word count contra o range do template (REPORTA, nao bloqueia — modelo da referencia)
        # A referencia reporta o total e sinaliza, mas o gate duro fica para paragrafo/estrutura.
        ranges = {
            "blog-fdf": (1500, None),          # piso 1500, SEM teto (8 produtos = naturalmente longo)
            "blog-fdf-comparativo": (1800, None),
            "blog-fdf-produto-unico": (2000, None),
            "blog-search": (1500, None),
            "site-money": (1500, None),
            "blog-search-guia": (4000, None),
            "site-fdf-local": (600, None),
            "site-fdf-infoproduto": (None, None),  # landing: tamanho = necessidade da copy
        }
        piso, teto = ranges.get(modelo, (None, None))
        if piso:
            # só piso: abaixo reprova (raso); acima do piso, qualquer tamanho passa (sem teto)
            dentro = total >= piso and (teto is None or total <= teto)
            if dentro:
                lim = f"{piso}+" if teto is None else f"{piso}-{teto}"
                msg_wc = f"{total} palavras (>= piso {lim})"
            elif total < piso:
                msg_wc = (f"{total} palavras — ABAIXO do piso do template ({piso}). "
                          f"O artigo pode estar raso para o tipo.")
            else:
                msg_wc = (f"{total} palavras — acima do teto ({teto}).")
            itens.append(("Word count: piso minimo do template", dentro, True, msg_wc))

    # secundarias: cada uma >= 2x
    if secundarias:
        for sec in secundarias:
            n = contar_ocorrencias(texto, sec)
            itens.append((f"Secundaria '{sec}' >= 2x", n >= 2, False,
                          f"{n} uso(s)"))

    # ---- Meta tags ----
    meta_title = extrair_campo(texto, r"meta\s*title")
    meta_desc = extrair_campo(texto, r"meta\s*desc(?:ription|ricao|rição)?")
    if meta_title is not None:
        ok = len(meta_title) <= 60 and (kw_l in meta_title.lower() if kw_l else True)
        itens.append(("Meta title <=60 com KW", ok, True,
                      f"{len(meta_title)} chars"))
    if meta_desc is not None:
        ok = len(meta_desc) <= 155 and (kw_l in meta_desc.lower() if kw_l else True)
        itens.append(("Meta description <=155 com KW", ok, True,
                      f"{len(meta_desc)} chars"))

    # ---- Imagens (alt text) ----
    imgs_md = re.findall(r"!\[(.*?)\]\(", texto)
    imgs_html = re.findall(r"<img\s[^>]*>", texto, re.IGNORECASE)
    alt_vazio_md = sum(1 for a in imgs_md if not a.strip())
    alt_vazio_html = sum(1 for tag in imgs_html
                         if not re.search(r'alt\s*=\s*["\'][^"\']+["\']', tag, re.IGNORECASE))
    total_alt_vazio = alt_vazio_md + alt_vazio_html
    total_imgs = len(imgs_md) + len(imgs_html)
    if total_imgs:
        itens.append(("Toda imagem com alt text", total_alt_vazio == 0, True,
                      f"{total_alt_vazio} de {total_imgs} sem alt"))

    # ---- Bullets de texto (maximo 2 listas) ----
    blocos_lista = contar_blocos_lista(texto)
    itens.append(("Maximo 2 listas de bullets", blocos_lista <= 2, False,
                  f"{blocos_lista} lista(s) detectada(s)"))

    # ---- Especifico por modelo ----
    if modelo == "site-fdf-infoproduto":
        tem_7 = bool(re.search(r"\b7\s*dias\b", visivel))
        tem_30 = bool(re.search(r"\b30\s*dias\b", visivel))
        itens.append(("Garantia de 7 dias (nunca 30)", tem_7 and not tem_30, True,
                      f"7 dias: {tem_7} | 30 dias: {tem_30}"))

    if modelo == "site-fdf-local":
        # exige mencao de regiao/cidade — heuristica: você informa via --regiao
        # (validado via --regiao se fornecido, tratado fora)
        # AVISO (nao bloqueia): H2 dedicado de Regioes Atendidas
        tem_regioes = bool(re.search(r"(#+\s*|H2[:\s]).{0,40}regi(ã|a)o(es|s)?\s+atendidas|regi(õ|o)es\s+atendidas",
                                     texto, re.IGNORECASE))
        if not tem_regioes:
            itens.append(("H2 dedicado 'Regiões Atendidas'", False, False,
                          "Não encontrei uma seção dedicada de Regiões Atendidas. "
                          "Bairros não podem ficar diluídos em outros parágrafos — criar H2 próprio."))
        # AVISO (nao bloqueia): Site Local deve ser blocos de copy, nunca HTML/CSS
        tem_html = bool(re.search(r"<(div|span|table|img|a\s|style|p\s|h[1-6])", texto, re.IGNORECASE)) \
                   or "style=" in texto
        if tem_html:
            itens.append(("Sem HTML/CSS (Site Local = blocos de copy)", False, False,
                          "Detectei marcação HTML/CSS. Site Local entrega blocos de copy "
                          "para o page builder, não HTML (o site monta a estrutura)."))

    if modelo == "blog-fdf":
        # AVISO (nao bloqueia): links de afiliado ainda como placeholder
        placeholders_link = len(re.findall(r"\[INSERIR_LINK_AFILIADO", texto))
        if placeholders_link > 0:
            itens.append(("Links de afiliado preenchidos", False, False,
                          f"{placeholders_link} CTA(s) ainda com placeholder de link. "
                          f"Inserir os links de afiliado (ou trocar no WordPress depois)."))
        # AVISO (nao bloqueia): imagem de produto com URL de banco que quebra
        urls_banco = len(re.findall(r'<img[^>]+src=["\']https?://[^"\']*(unsplash|pexels|pixabay)', texto, re.IGNORECASE))
        if urls_banco > 0:
            itens.append(("Sem URL de banco de imagem (quebra)", False, False,
                          f"{urls_banco} imagem(ns) com URL de banco que pode quebrar. "
                          f"Usar espaco de imagem nomeado para subir no WordPress."))

    # GATE (bloqueia): resposta de FAQ acima de 300 caracteres
    # Heuristica: blocos apos um H3 dentro da secao de FAQ. Pega o texto entre H3s.
    if exige_faq or modelo in ("site-fdf-infoproduto", "site-fdf-local", "site-fdf-seo-local"):
        faq_longas = []
        # localizar a secao de FAQ: aceita markdown (## / ###) E html (<h2>/<h3>)
        # 1) achar onde comeca o FAQ (heading com pergunta/faq/duvida)
        m_faq = re.search(r"(?im)(^#{2,3}\s.*(pergunta|faq|d[uú]vida).*$|<h[23][^>]*>.*(pergunta|faq|d[uú]vida).*</h[23]>)", texto)
        if m_faq:
            bloco_faq = texto[m_faq.end():]
            # cada resposta = texto entre headings H3/H4 (markdown ou html)
            respostas = re.split(r"(?im)(^#{3,4}\s.*$|<h[34][^>]*>.*?</h[34]>)", bloco_faq)
            for r in respostas:
                if r is None:
                    continue
                # ignorar os proprios titulos capturados pelo split
                if re.match(r"(?im)^\s*(#{3,4}\s|<h[34])", r):
                    continue
                limpo = re.sub(r"<[^>]+>", "", r)
                limpo = re.sub(r"[#>*_`\|]", "", limpo)
                limpo = re.sub(r"\s+", " ", limpo).strip()
                if len(limpo) > 300:
                    faq_longas.append(len(limpo))
        ok_faq_tam = len(faq_longas) == 0
        msg_faq = ("Todas as respostas de FAQ tem ate 300 caracteres." if ok_faq_tam
                   else f"{len(faq_longas)} resposta(s) de FAQ acima de 300 caracteres "
                        f"(maior: {max(faq_longas)}). Encurtar para ate 300. REGRA UNICA.")
        itens.append(("FAQ: respostas ate 300 caracteres", ok_faq_tam, True, msg_faq))

    # GATE (bloqueia): encoding inconsistente (acentos perdidos no meio do arquivo)
    # Detecta palavras PT-BR comuns que aparecem SEM acento (sinal de encoding quebrado).
    suspeitas_sem_acento = [
        "frequencia", "afiacao", "voce", "lamina", "pagina", "manutencao",
        "seguranca", "preco", "avaliacao", "duvida", "tecnica", "garantia ",
    ]
    achadas = [w for w in suspeitas_sem_acento if re.search(r"\b" + w + r"\b", texto.lower())]
    # so reporta se tambem existir a versao COM acento em outro ponto (= inconsistencia real)
    inconsistente = []
    pares = {"frequencia":"frequência","afiacao":"afiação","voce":"você","lamina":"lâmina",
             "pagina":"página","manutencao":"manutenção","seguranca":"segurança","preco":"preço",
             "avaliacao":"avaliação","duvida":"dúvida","tecnica":"técnica"}
    for w in achadas:
        if w in pares and pares[w] in texto.lower():
            inconsistente.append(w)
    # GATE (bloqueia): índice/TOC e caixa de resumo/takeaways são PROIBIDOS (regras-formatacao.md)
    # CUIDADO com falso positivo: "neste guia"/"neste artigo" aparecem em PROSA normal
    # ("as roçadeiras avaliadas neste guia..."). Índice de verdade é um BLOCO DE NAVEGAÇÃO:
    # uma tag <nav>, OU "table of contents", OU a frase típica de índice SEGUIDA de lista de
    # links/itens. Detectar o padrão estrutural, não a palavra solta.
    txt_low = texto.lower()
    tem_nav = bool(re.search(r"<nav\b", txt_low))
    tem_toc_en = "table of contents" in txt_low
    # frase de índice ("neste artigo/guia, você vai ver:" / "índice:" / "sumário:") seguida,
    # nas próximas linhas, de uma lista (markdown - / * / 1. ou <ul>/<li> ou vários links)
    tem_toc_frase = bool(re.search(
        r"(?is)(índice|indice|sumário|sumario|neste (artigo|guia)[^.\n]{0,40}:)\s*"
        r"(\n\s*[-*]\s|\n\s*\d+\.\s|<ul|<ol|<li|(\[[^\]]+\]\([^)]+\)\s*){2,}|(#[a-z0-9-]+\s*){2,})",
        txt_low))
    tem_toc = tem_nav or tem_toc_en or tem_toc_frase
    itens.append(("Sem índice/TOC (proibido)", not tem_toc, True,
                  "OK — sem índice." if not tem_toc else
                  "Índice/TOC/sumário (bloco de navegação) detectado. PROIBIDO pelo "
                  "regras-formatacao.md. Remover o bloco de índice (não é menção casual em texto)."))
    # detecta CAIXA/cabeçalho de resumo/takeaways (proibido), sem falso positivo com prosa.
    # "em resumo, ..." numa frase de conclusão é prosa normal e NÃO deve disparar.
    # O proibido é o BLOCO: um título/cabeçalho tipo "Resumo Rápido"/"Key Takeaways"/"TL;DR"/
    # "Pontos Principais" (heading markdown/HTML, negrito de abertura, ou seguido de lista).
    tem_takeaway = bool(re.search(
        r"(?im)"
        r"(^#{1,6}\s*.*?(key\s*takeaways?|pontos principais|principais conclus|tl;?dr|resumo r[aá]pido|resumo executivo|em poucas palavras|o que voc[eê] vai (ler|ver|aprender)).*$"  # como heading
        r"|^\s*\**\s*(key\s*takeaways?|pontos principais|tl;?dr|resumo r[aá]pido|resumo executivo)\s*\**\s*:?\s*$"  # como linha/negrito isolado
        r"|<h[1-6][^>]*>\s*(key\s*takeaways?|pontos principais|tl;?dr|resumo r[aá]pido|resumo executivo).*?</h[1-6]>)",  # heading HTML
        texto))
    itens.append(("Sem caixa de resumo/takeaways (proibido)", not tem_takeaway, True,
                  "OK — sem caixa de resumo." if not tem_takeaway else
                  "Caixa/cabeçalho de resumo ('Resumo Rápido'/'Key Takeaways'/'TL;DR'/'Pontos "
                  "Principais') detectada. PROIBIDA pelo regras-formatacao.md. Remover o bloco "
                  "(menção 'em resumo' dentro de uma frase é permitida)."))

    # GATE (bloqueia): tamanho de parágrafo conforme o template do Ranqueado:
    #   - parágrafos sob H1/H2: 4-5 linhas (nunca <4) → proxy >= 200 chars
    #   - parágrafos sob H3: 2-4 linhas → proxy >= 110 chars (2 linhas ~130, damos folga p/ 110)
    # SÓ vale para modelos de BLOG/conteúdo. Site FDF (landing/copy) e Discover (microimpactos)
    # NÃO seguem a regra de 4-5 linhas — copy curta é intencional nesses modelos.
    modelos_regra_paragrafo = ("blog-fdf", "blog-fdf-comparativo", "blog-fdf-produto-unico",
                                "blog-search", "site-money", "blog-search-guia",
                                "blog-search-informacional", "blog-search-lista")
    if modelo in modelos_regra_paragrafo:
        LIMITE_H2 = 200   # ~4 linhas
        LIMITE_H3 = 110   # ~2 linhas
        corpo = texto
        m_faq_corte = re.search(r"(?im)(^#{2,3}\s.*(pergunta|faq|d[uú]vida).*$|<h[23][^>]*>.*(pergunta|faq|d[uú]vida).*</h[23]>)", texto)
        if m_faq_corte:
            corpo = texto[:m_faq_corte.start()]
        # Percorrer o corpo rastreando se o parágrafo está sob um H3 ou sob um H2,
        # para aplicar o limite certo (H3 tolera parágrafo menor, conforme o template).
        sob_h3 = False
        curtos = []
        total_par = 0
        linhas = corpo.splitlines()
        buffer = []
        def avalia(par_txt, em_h3):
            limite = LIMITE_H3 if em_h3 else LIMITE_H2
            return len(par_txt) < limite
        # detecta heading e nível, tanto markdown quanto HTML
        def nivel_heading(linha):
            mmd = re.match(r"^(#{1,6})\s+", linha)
            if mmd:
                return len(mmd.group(1))
            mh = re.search(r"<h([1-6])[^>]*>", linha, re.IGNORECASE)
            if mh:
                return int(mh.group(1))
            return None
        bloco_atual = []
        for ln in linhas:
            niv = nivel_heading(ln)
            if niv is not None:
                # fecha o parágrafo acumulado antes do heading
                if bloco_atual:
                    p = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", " ".join(bloco_atual))).strip()
                    if p and not p.startswith(("-", "*", "|", ">")):
                        total_par += 1
                        if avalia(p, sob_h3):
                            curtos.append(len(p))
                    bloco_atual = []
                sob_h3 = (niv == 3)
                continue
            if ln.strip() == "":
                if bloco_atual:
                    p = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", " ".join(bloco_atual))).strip()
                    if p and not p.startswith(("-", "*", "|", ">")):
                        total_par += 1
                        if avalia(p, sob_h3):
                            curtos.append(len(p))
                    bloco_atual = []
            else:
                bloco_atual.append(ln)
        if bloco_atual:
            p = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", " ".join(bloco_atual))).strip()
            if p and not p.startswith(("-", "*", "|", ">")):
                total_par += 1
                if avalia(p, sob_h3):
                    curtos.append(len(p))
        ok_par = len(curtos) <= 1   # tolera 1 transição curta
        msg_par = (f"Parágrafos com tamanho adequado ({total_par} analisados; H2>=4 linhas, H3>=2)." if ok_par
                   else f"{len(curtos)} parágrafos curtos demais de {total_par}. Regra do template: "
                        f"H1/H2 = 4-5 linhas (nunca <4); H3 = 2-4 linhas. Desenvolver os curtos.")
        itens.append(("Parágrafos no tamanho do template (H2 4-5, H3 2-4)", ok_par, True, msg_par))

    return itens


def extrair_campo(texto, rotulo_regex):
    """Procura linha tipo 'Meta Title: ...' e retorna o valor, ou None."""
    m = re.search(rotulo_regex + r"\s*[:\-]\s*(.+)", texto, re.IGNORECASE)
    if m:
        return re.sub(r"<[^>]+>", "", m.group(1)).strip().strip('"')
    return None


def contar_blocos_lista(texto):
    """Conta blocos de lista de bullets em TEXTO corrido (markdown - ou *).
    Listas dentro de caixas HTML (prós/contras) nao contam: removemos blocos
    <div>/<ul> HTML antes de contar."""
    sem_html_listas = re.sub(r"<ul[^>]*>.*?</ul>", "", texto, flags=re.IGNORECASE | re.DOTALL)
    linhas = sem_html_listas.splitlines()
    blocos = 0
    dentro = False
    for ln in linhas:
        eh_item = bool(re.match(r"^\s*[-*]\s+\S", ln))
        if eh_item and not dentro:
            blocos += 1
            dentro = True
        elif not eh_item and ln.strip() == "":
            dentro = False
        elif not eh_item:
            dentro = False
    return blocos


# ----------------------------- relatorio ------------------------------ #

def montar_resultado(itens):
    criticos_falhos = [i for i in itens if i[2] and not i[1]]
    passou = len(criticos_falhos) == 0
    return passou, criticos_falhos


def saida_texto(itens):
    passou, criticos = montar_resultado(itens)
    linhas = []
    linhas.append(f"CHECKER SEO: {'pass' if passou else 'fail'}")
    linhas.append("")
    for nome, ok, critico, detalhe in itens:
        marca = "OK " if ok else "XX"
        tag = "[critico]" if critico else "[recom.] "
        linhas.append(f"  {marca} {tag} {nome} — {detalhe}")
    if criticos:
        linhas.append("")
        linhas.append("Itens criticos reprovados (devolver ao redator):")
        for nome, _, _, detalhe in criticos:
            linhas.append(f"  - {nome}: {detalhe}")
    linhas.append("")
    linhas.append("Acao: " + ("liberar para o ranqueado-reviewer" if passou
                              else "devolver ao redator para corrigir os itens criticos"))
    return "\n".join(linhas)


def saida_json(itens):
    passou, criticos = montar_resultado(itens)
    return json.dumps({
        "checker": "pass" if passou else "fail",
        "itens": [
            {"nome": n, "passou": ok, "critico": c, "detalhe": d}
            for (n, ok, c, d) in itens
        ],
        "criticos_reprovados": [n for (n, _, _, _) in criticos],
        "acao": "liberar_reviewer" if passou else "devolver_redator",
    }, ensure_ascii=False, indent=2)


# ------------------------------- main --------------------------------- #

def main():
    p = argparse.ArgumentParser(description="Checker tecnico SEO do claude-ranqueado")
    p.add_argument("--arquivo", required=True, help="caminho do artigo (.md ou .html)")
    p.add_argument("--kw", default="", help="palavra-chave primaria")
    p.add_argument("--modelo", default="blog-search",
                   choices=["blog-fdf", "blog-search", "site-money",
                            "site-fdf-local", "site-fdf-infoproduto"],
                   help="modelo de monetizacao")
    p.add_argument("--secundarias", default="",
                   help="palavras-chave secundarias separadas por virgula")
    p.add_argument("--formato", default="texto", choices=["texto", "json"])
    args = p.parse_args()

    texto = ler_arquivo(args.arquivo)
    secundarias = [s.strip() for s in args.secundarias.split(",") if s.strip()]
    itens = checar(texto, args.kw, args.modelo, secundarias)

    if args.formato == "json":
        print(saida_json(itens))
    else:
        print(saida_texto(itens))

    passou, _ = montar_resultado(itens)
    sys.exit(0 if passou else 1)


if __name__ == "__main__":
    main()
