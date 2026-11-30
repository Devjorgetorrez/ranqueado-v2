#!/usr/bin/env python3
"""
baixar_imagem_produto.py — pega a FOTO OFICIAL de um produto a partir do link
dele (link de afiliado ou página da loja) e salva na mídia do site.

Para que serve: no Blog FDF (layout Veredito), cada produto do ranking precisa
de foto. Em vez de deixar o campo `imagem` vazio, a skill ranqueado-site roda
este script para cada produto com o link que o usuário informou no planejamento.

Como acha a foto, nesta ordem (o primeiro que der certo):
  1. dados estruturados da página (JSON-LD Product → image);
  2. foto principal da Amazon (data-old-hires / hiRes / landingImage);
  3. foto principal do Mercado Livre (ui-pdp-image / data-zoom);
  4. og:image / twitter:image.
Segue os redirecionamentos do link encurtado (amzn.to, mercadolivre.com/sec/...).

Não contorna bloqueio: se a loja pedir verificação (captcha) ou recusar o acesso,
o script para com código 2 e diz isso. Amazon, Mercado Livre e grandes varejistas
costumam recusar acesso automático à PÁGINA; por isso o caminho principal da skill
é abrir o link no navegador (como uma pessoa), ler o endereço da foto principal e
chamar este script com --imagem (o arquivo da foto, no servidor de imagens da loja,
baixa normalmente). Se nem assim der, a skill pede a foto ao usuário — nunca
inventa foto nem usa foto de outro produto.

Uso:
  python baixar_imagem_produto.py --url <link> --slug <slug-do-produto> --midia <pasta site/midia>
  python baixar_imagem_produto.py --imagem <endereço direto da imagem> --slug ... --midia ...

  python baixar_imagem_produto.py --arquivo <foto no computador> --slug ... --midia ...

Toda foto sai QUADRADA (1000x1000, WebP, fundo branco), com o produto
centralizado e a sobra de fundo cortada: no ranking todas ficam do mesmo
tamanho e alinhadas.

Saída (stdout, a skill lê esta linha):
  IMAGEM=/midia/produtos/<slug>.webp     (ou .jpg/.png se não houver Pillow)
Códigos: 0 ok | 2 loja bloqueou / foto não encontrada | 1 erro de uso ou rede
"""
import argparse
import html
import io
import json
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/130.0 Safari/537.36")
CABECALHOS = {
    "User-Agent": UA,
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.6",
}
MINIMO_BYTES = 2_000    # menor que isso é ícone/pixel de rastreio, não foto de produto
SINAIS_BLOQUEIO = ("captcha", "robot check", "não sou um robô", "nao sou um robo",
                   "automated access", "acesso negado", "access denied")


def sair(codigo, msg):
    print(f"[baixar_imagem_produto] {msg}", file=sys.stderr)
    sys.exit(codigo)


def baixar(url, timeout=25):
    req = urllib.request.Request(url, headers=CABECALHOS)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.geturl(), r.headers.get("Content-Type", ""), r.read()


def _imagens_jsonld(dados):
    """Procura `image` de um Product em qualquer nível do JSON-LD."""
    achadas = []
    pilha = [dados]
    while pilha:
        n = pilha.pop()
        if isinstance(n, list):
            pilha.extend(n)
        elif isinstance(n, dict):
            tipo = n.get("@type")
            tipos = tipo if isinstance(tipo, list) else [tipo]
            if "Product" in tipos and n.get("image"):
                img = n["image"]
                for i in (img if isinstance(img, list) else [img]):
                    if isinstance(i, dict):
                        i = i.get("url") or i.get("contentUrl")
                    if isinstance(i, str):
                        achadas.append(i)
            pilha.extend(v for v in n.values() if isinstance(v, (list, dict)))
    return achadas


def achar_foto(pagina, url_final):
    texto = pagina
    candidatas = []

    for bloco in re.findall(r'<script[^>]+application/ld\+json[^>]*>(.*?)</script>', texto, re.S | re.I):
        try:
            candidatas += _imagens_jsonld(json.loads(html.unescape(bloco).strip()))
        except (ValueError, TypeError):
            continue

    # Amazon: foto principal em alta
    for padrao in (r'data-old-hires="([^"]+)"', r'"hiRes":"(https:[^"]+)"', r'"large":"(https:[^"]+)"',
                   r'id="landingImage"[^>]+src="([^"]+)"'):
        candidatas += re.findall(padrao, texto)

    # Mercado Livre: foto principal
    candidatas += re.findall(r'class="ui-pdp-image[^"]*"[^>]+data-zoom="([^"]+)"', texto)
    candidatas += re.findall(r'data-zoom="([^"]+)"[^>]+class="ui-pdp-image', texto)

    for prop in ("og:image:secure_url", "og:image", "twitter:image"):
        candidatas += re.findall(
            rf'<meta[^>]+(?:property|name)=["\']{re.escape(prop)}["\'][^>]+content=["\']([^"\']+)', texto, re.I)
        candidatas += re.findall(
            rf'<meta[^>]+content=["\']([^"\']+)["\'][^>]+(?:property|name)=["\']{re.escape(prop)}["\']', texto, re.I)

    vistas = set()
    for c in candidatas:
        c = html.unescape(c.replace("\\/", "/")).strip()
        if not c or c.startswith("data:") or c.lower().endswith(".svg"):
            continue
        c = urllib.parse.urljoin(url_final, c)
        if c not in vistas:
            vistas.add(c)
            yield c


LADO = 1000          # toda foto de produto sai quadrada, LADO x LADO
MARGEM = 0.08        # respiro em volta do produto (8% de cada lado)


def padronizar(img):
    """Produto centralizado num quadrado branco, sempre do mesmo tamanho.

    Fotos de loja chegam em formatos diferentes (larga e baixa, alta e fina,
    com sobra de fundo de um lado). Sem isto, no ranking cada produto aparecia
    de um tamanho e fora do centro. Passos: corta a sobra de fundo claro em
    volta do produto, encaixa no quadrado mantendo a proporção e centraliza.
    """
    from PIL import Image, ImageChops
    fundo = Image.new("RGB", img.size, (255, 255, 255))
    diff = ImageChops.difference(img, fundo).convert("L").point(lambda v: 255 if v > 18 else 0)
    caixa = diff.getbbox()
    if caixa:
        img = img.crop(caixa)
    util = round(LADO * (1 - 2 * MARGEM))
    escala = min(util / img.width, util / img.height)
    novo = (max(1, round(img.width * escala)), max(1, round(img.height * escala)))
    img = img.resize(novo, Image.LANCZOS)
    quadro = Image.new("RGB", (LADO, LADO), (255, 255, 255))
    quadro.paste(img, ((LADO - novo[0]) // 2, (LADO - novo[1]) // 2))
    return quadro


def salvar(conteudo, destino_sem_ext):
    """Converte para WebP quadrado e padronizado (se o Pillow existir); senão grava como veio."""
    try:
        from PIL import Image
        img = Image.open(io.BytesIO(conteudo))
        img.load()
        if img.mode in ("P", "LA") or (img.mode == "RGBA" and img.getextrema()[3][0] < 255):
            img = img.convert("RGBA")
            fundo = Image.new("RGBA", img.size, (255, 255, 255, 255))  # produto sobre fundo branco
            fundo.alpha_composite(img)
            img = fundo.convert("RGB")
        else:
            img = img.convert("RGB")
        if min(img.size) < 200:
            sair(2, f"a foto encontrada é pequena demais ({img.width}x{img.height}) — procure outra fonte ou peça a foto ao usuário")
        img = padronizar(img)
        caminho = destino_sem_ext.with_suffix(".webp")
        img.save(caminho, "WEBP", quality=85, method=6)
        return caminho
    except ImportError:
        ext = ".png" if conteudo[:4] == b"\x89PNG" else ".webp" if conteudo[8:12] == b"WEBP" else ".jpg"
        caminho = destino_sem_ext.with_suffix(ext)
        caminho.write_bytes(conteudo)
        return caminho


def main():
    ap = argparse.ArgumentParser(description="Baixa a foto oficial do produto para a mídia do site")
    origem = ap.add_mutually_exclusive_group(required=True)
    origem.add_argument("--url", help="link de afiliado ou página do produto na loja")
    origem.add_argument("--imagem", help="endereço direto da imagem (quando a loja bloqueia a página)")
    origem.add_argument("--arquivo", help="foto que já está no computador (enviada pelo usuário, ou para padronizar de novo)")
    ap.add_argument("--slug", required=True, help="slug do produto (nome do arquivo)")
    ap.add_argument("--midia", required=True, help="pasta de mídia do site (ex.: <cliente>/site/midia)")
    a = ap.parse_args()

    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", a.slug):
        sair(1, "slug inválido: use só letras minúsculas, números e traço")
    pasta = Path(a.midia) / "produtos"
    pasta.mkdir(parents=True, exist_ok=True)

    if a.arquivo:
        origem_local = Path(a.arquivo)
        if not origem_local.is_file():
            sair(1, f"arquivo não encontrado: {origem_local}")
        caminho = salvar(origem_local.read_bytes(), pasta / a.slug)
        if caminho.resolve() != origem_local.resolve() and origem_local.parent.resolve() == pasta.resolve()                 and origem_local.stem == a.slug:
            origem_local.unlink()  # trocou de extensão: não deixar a versão antiga solta
        print(f"IMAGEM=/midia/produtos/{caminho.name}")
        return

    if a.imagem:
        fotos = [a.imagem]
    else:
        try:
            url_final, tipo, corpo = baixar(a.url)
        except urllib.error.HTTPError as e:
            sair(2, f"a loja recusou o acesso à página (HTTP {e.code}) — peça a foto ao usuário")
        except (urllib.error.URLError, TimeoutError) as e:
            sair(1, f"não consegui abrir o link: {e}")
        pagina = corpo.decode("utf-8", errors="replace")
        if any(s in pagina[:20000].lower() for s in SINAIS_BLOQUEIO) and "og:image" not in pagina:
            sair(2, "a loja pediu verificação de robô (captcha) — não contorno isso; peça a foto ao usuário")
        fotos = list(achar_foto(pagina, url_final))
        if not fotos:
            sair(2, "não achei a foto do produto na página — peça a foto ao usuário")

    for foto in fotos[:6]:
        try:
            _, tipo, conteudo = baixar(foto)
        except (urllib.error.URLError, TimeoutError):
            continue
        if not tipo.startswith("image/") or "svg" in tipo or len(conteudo) < MINIMO_BYTES:
            continue
        caminho = salvar(conteudo, pasta / a.slug)
        print(f"IMAGEM=/midia/produtos/{caminho.name}")
        print(f"[baixar_imagem_produto] OK — {caminho} (de {foto[:120]})", file=sys.stderr)
        return
    if a.imagem:
        sair(2, "esse endereço não devolveu uma imagem válida — peça a foto (ou outro endereço) ao usuário")
    sair(2, "achei endereços de foto, mas nenhum baixou como imagem válida — peça a foto ao usuário")


if __name__ == "__main__":
    main()
