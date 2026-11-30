---
name: ranqueado-desdobrar
description: >
  Desdobra um ranking do Blog FDF (SiteFlow) em textos ORIGINAIS: uma review
  completa para cada produto do ranking e um texto para cada comparativo "A vs B"
  entre os produtos. Cada texto tem o seu planejamento (palavra-chave pesquisada),
  outline, redator, checker e reviewer do Ranqueado, e segue o padrão de SEO.
  Roda em BLOCOS, com uma pergunta ao usuário entre um bloco e outro, e guarda o
  progresso em arquivo para continuar de onde parou. Use quando o ranking ficar
  pronto ("melhor X" gravado no site) ou quando o usuário disser "desdobrar",
  "fazer as reviews dos produtos", "fazer os comparativos", "continuar o
  desdobramento".
user-invokable: true
argument-hint: "<slug-do-ranking> [nome-do-cliente] | continuar [nome-do-cliente]"
license: Todos os direitos reservados (ver LICENSE)
---
# ranqueado-desdobrar — um ranking vira várias páginas originais

Um ranking ("melhor moedor de café") já gera sozinho, pelo molde do site, a página
de review de cada produto e a página "A vs B" de cada par. Sem esta skill, essas
páginas usam o texto do bloco do ranking (cópia) e o nome comercial do produto
como palavra-chave. Esta skill escreve, para cada uma, um **texto original, com
planejamento e com SEO**.

**Por que em blocos:** um ranking de 10 produtos gera 10 reviews e 45 comparativos.
Escrever tudo de uma vez sobrecarrega o modelo e piora o texto. Por isso o trabalho
anda um texto por vez, em blocos, com o progresso salvo em disco a cada texto.

---

## Regras que não se negociam

1. **Um texto por vez, do começo ao fim**, antes de começar o próximo. Cada agente
   é chamado com `run_in_background: false` e a skill espera a resposta.
2. **Cada texto passa pelo processo completo do Ranqueado**: `ranqueado-planejamento`
   → `ranqueado-outline` → `revisor-pauta` → `redator-blog-fdf` → `ranqueado-checker`
   → `ranqueado-reviewer` (nota 90 ou mais e zero P0; até 3 rodadas de correção).
   Nunca a `blog-write` nem a própria sessão escrevendo o texto.
3. **Texto original.** O redator recebe o texto do bloco do produto no ranking (e,
   nos comparativos, os textos já escritos dos dois produtos) como **material que
   ele NÃO pode repetir**: nenhuma frase igual, nenhum parágrafo reaproveitado. O
   `checar_padrao_seo.py` acusa cópia (frases iguais entre páginas).
4. **Palavra-chave pesquisada, nunca inventada.** A review não é otimizada para o
   nome de catálogo ("Marca Modelo XYZ-123"), e sim para como as pessoas
   buscam aquele produto (ex.: "moedor marca modelo", "marca modelo é
   bom"). O planejamento escolhe pela busca real (sugestões do Google, SERP).
5. **Padrão de SEO em todo texto**: palavra-chave no título, na meta description,
   no H1, no 1º parágrafo, no 1º e no último H2, densidade de 0,5% a 1% e alt nas
   imagens. O molde do site garante título, H1 e alt; o texto garante o resto.
6. **Nunca inventar dado de produto.** Nota, preço, ficha, prós e contras vêm do
   arquivo do produto (`[PASTA]/site/_astro/src/content/produtos/<slug>.md`) e da
   pesquisa do planejamento. Faltou → `[CAMPO]`.
7. **Pergunta só entre blocos**, uma por vez, e o trabalho para até a resposta.
8. **Nada vai ao ar sozinho.** Os textos ficam nos arquivos do site, mas só aparecem
   quando o usuário publica o ranking e os produtos no painel.
9. **CTA de venda DENTRO do texto**. O botão do topo e
   o bloco "Onde comprar" do molde não bastam: o corpo de toda review e de todo
   comparativo leva chamadas para a loja ao longo da leitura, no momento em que o
   leitor decide.
   - **Review:** 3 a 4 CTAs no corpo — logo depois da resposta do 1º H2 (resumo),
     no meio (depois da seção que mais vende: nota, rendimento ou o ponto forte) e
     no veredito final. Pelo menos um no perfil "para quem é".
   - **Comparativo:** 1 CTA para cada produto (no trecho em que ele vence um
     critério ou serve a um perfil) e os 2 de novo no último H2 do corpo (um para
     cada perfil). Mínimo de 4 no total.
   - **Formato no SiteFlow** (o markdown comum sai sem `rel`): link em HTML, com o
     `linkAfiliado` do arquivo do produto, em frase própria ou no fim do parágrafo:
     `<a href="<linkAfiliado>" rel="sponsored nofollow noopener" target="_blank">Ver o preço de hoje da <Produto> na <loja></a>`.
     Texto de ação com o benefício ou o perfil ("Conferir o preço da <Produto>
     para o seu fogão a gás"), variado entre os CTAs e entre as páginas (não
     repetir a mesma frase: o conferidor acusa cópia).
   - **Proibido no CTA:** urgência ou escassez inventada ("últimas unidades", "só
     hoje"), desconto que não está na loja, preço sem data. Preço, se citado, é o
     do arquivo do produto com "na <loja>, em DD/MM/AAAA".
   - O redator recebe esta regra e o `linkAfiliado` dos produtos. O
     `ranqueado-checker` conta os CTAs (review com menos de 3, comparativo com menos
     de 4 → reprova) e o `ranqueado-reviewer` trata CTA ausente, sem `rel` ou com
     urgência inventada como **P1**.
10. **Todo fato e todo relato com o link da fonte.** Erros a evitar: relato de
    comprador sem fonte, relato atribuído ao site ou à marca errada, número da
    embalagem tratado como medição e ficha da loja citada ao contrário. O reviewer
    sozinho não pega isso, porque confere o texto contra o planejamento: por isso o
    planejamento traz os links.
    - **Planejamento:** cada fato e cada relato vem com a **URL exata** e o trecho
      curto da fonte ("<site>, <url>: 'trecho da fonte'"). Sem URL → o fato não
      entra. Dado só de resumo de busca (página não aberta) vai marcado
      "não confirmado" e o redator não usa como fato.
    - **Ficha da loja:** o planejamento abre a página do produto e copia o que ela
      diz de verdade, inclusive quando está errado (ex.: alumínio "para indução").
      O texto avisa o erro do anúncio, nunca diz que a ficha confirma o contrário.
    - **Relato de comprador:** sempre no singular quando é um só ("um comprador
      relata"), com o site; nada de "compradores criticam" a partir de um comentário.
      Explicação do redator para um relato vai como hipótese, não como causa.
    - **Redator:** só usa fato com URL no planejamento ou no arquivo do produto.
    - **Antes de gravar** cada review e cada comparativo: um agente de auditoria
      (sem ser o redator) abre as URLs citadas e marca cada afirmação como
      CONFERE / DIVERGE / SEM FONTE, e procura cópia (8+ palavras iguais) nas
      páginas concorrentes. Qualquer DIVERGE ou SEM FONTE → **P0**, volta ao
      redator e passa de novo pelo reviewer.

---

## Antes de começar

1. Descobrir `[PASTA]` (pasta do cliente) como na `ranqueado-site` e `[SF]` (o
   SiteFlow instalado, `~/.claude/ranqueado-siteflow`).
2. O ranking precisa estar gravado no site: `[PASTA]/site/_astro/src/content/posts/<slug>.md`
   com `tipo: "ranking"` e a lista `produtos:`. Sem isso → "Primeiro grave o
   ranking no site (`/ranqueado-site gravar`)."
3. Ler o `projeto.md` (tom de voz, nicho, autor) e o arquivo de cada produto do ranking.
4. **Arquivo de progresso** `[PASTA]/desdobramento/<slug-do-ranking>.md`. Se existir,
   CONTINUAR dele (não refazer o que está `feito`). Se não existir, criar:

```markdown
# Desdobramento — <título do ranking>
ranking: <slug> · produtos: N · reviews: N · comparativos: N×(N−1)÷2 · início: AAAA-MM-DD

## Bloco 1 — Reviews de produto único
| # | produto (slug) | palavra-chave | nota reviewer | status |
|---|---|---|---|---|
| 1 | <slug> | | | pendente |

## Bloco 2 — Comparativos
| # | par (página) | palavra-chave | nota reviewer | status |
|---|---|---|---|---|
| 1 | <a>-vs-<b> | | | pendente |
```

   Ordem do Bloco 1: a ordem do ranking. Ordem do Bloco 2: primeiro os pares
   principais (1º×2º, 1º×3º, 2º×3º), depois os demais, na ordem do ranking. O nome
   da página do par é o mesmo do site (`<a>-vs-<b>` na ordem em que o ranking lista
   os dois). Status: `pendente`, `feito` ou `falhou (motivo)`.

---

## Bloco 0 — fim do ranking (a pergunta de entrada)

> "O ranking **<título>** está pronto. Ele gera **N reviews** de produto e
> **M comparativos**. Posso seguir agora com os textos de review de produto único?"

Sim → Bloco 1. Não → parar (o arquivo de progresso fica para depois:
`/ranqueado-desdobrar continuar`).

---

## Bloco 1 — Reviews de produto único

Para cada produto `pendente`, nesta ordem:

1. **Planejamento** (`ranqueado-planejamento`), modo **review de produto único**:
   - pesquisar como o produto é buscado (sugestões do Google para a marca + modelo,
     "é bom", "vale a pena", "review", "reclamação"; SERP desses termos);
   - escolher a **palavra-chave primária na forma exata buscada** e as secundárias;
   - ler as reviews concorrentes do mesmo produto (H2 que todas cobrem);
   - definir o tamanho pelo que os concorrentes cobrem (sem faixa fixa).
   Passar ao agente: os dados do arquivo do produto e o tom de voz do projeto.
2. **Outline** (`ranqueado-outline`, "Review único") → **`revisor-pauta`** (gate).
3. **Redator** (`redator-blog-fdf`), modo **produto único**, ambiente SiteFlow. Passar:
   outline aprovado, palavra-chave, dados do produto, tom de voz e o **texto do
   bloco do ranking como "não repetir"**. O texto abre com a palavra-chave no 1º
   parágrafo, tem a palavra-chave no 1º e no último H2 do corpo, e não usa H1.
   Passar também o `linkAfiliado` e a loja do produto e pedir **3 a 4 CTAs de venda
   no corpo** (regra 9).
4. **`ranqueado-checker`** e **`ranqueado-reviewer`** (90+, zero P0, até 3 rodadas), e depois a **auditoria de fontes e de cópia** (regra 10): DIVERGE ou SEM FONTE = P0, volta ao redator.
5. **Gravar** `[PASTA]/site/_astro/src/content/analises/<slug-do-produto>.md`
   (formato do painel: uma linha por campo, listas em JSON):
   ```
   ---
   produto: "<slug-do-produto>"
   kwPrimaria: "<palavra-chave exata>"
   titulo: "<H1, até 70, com a palavra-chave>"
   metaDescription: "<80 a 165, com a palavra-chave>"
   publicadoEm: "AAAA-MM-DD"
   autor: "<slug do autor>"
   faq: [{"pergunta": "…", "resposta": "…"}]
   geradoPorIA: true
   ---
   <corpo da review em markdown, com ## intertítulos>
   ```
   E no arquivo do produto, acrescentar `kwPrimaria: "<a mesma palavra-chave>"`.
6. Marcar `feito` no progresso, com a palavra-chave e a nota. **Salvar antes de
   começar o próximo.** A cada 5 reviews, uma linha de andamento ao usuário
   ("5 de 10 reviews prontas"), sem parar.

**Fim do Bloco 1:**
```bash
npm --prefix "[PASTA]/site/_astro" run build
python "[SF]/scripts/validar_dados_estruturados.py" --dist "[PASTA]/site/_astro/dist"
python "[SF]/scripts/checar_padrao_seo.py" --dist "[PASTA]/site/_astro/dist"
```
O conferidor só lê páginas publicadas: para conferir, rode com o ranking e os
produtos publicados na prévia e volte o status depois. Review com erro (cópia,
palavra-chave fora de posição, densidade) → volta ao redator, pelo fluxo acima.

> "As **N reviews** de produto estão prontas e conferidas. Posso seguir agora com
> os textos de comparativo?"

---

## Bloco 2 — Comparativos

Os comparativos andam em **sub-blocos de 10 pares**. Para cada par `pendente`:

1. **Planejamento** (`ranqueado-planejamento`), modo **comparativo**
   (`blog-fdf-comparativo`): como o par é buscado ("A vs B", "A ou B", "A ou B
   qual o melhor"); escolher a palavra-chave na forma exata buscada. Sem busca
   para o par → usar "<Produto A> vs <Produto B>" com os nomes curtos.
2. **Outline** → **`revisor-pauta`**.
3. **Redator** (`redator-blog-fdf`), modo **comparativo**, ambiente SiteFlow. Passar
   os dados dos dois produtos e, como "não repetir", o bloco de cada um no ranking
   e as duas reviews do Bloco 1. Pedir também um **veredito de 2 a 3 frases** com
   números dos dois, e **no mínimo 4 CTAs de venda no corpo** (regra 9), com o
   `linkAfiliado` de cada produto.
4. **`ranqueado-checker`** e **`ranqueado-reviewer`** (90+, zero P0, até 3 rodadas), e depois a **auditoria de fontes e de cópia** (regra 10): DIVERGE ou SEM FONTE = P0, volta ao redator.
5. **Gravar** `[PASTA]/site/_astro/src/content/comparativos/<a>-vs-<b>.md`:
   ```
   ---
   a: "<slug A>"
   b: "<slug B>"
   kwPrimaria: "<palavra-chave exata>"
   titulo: "<H1 com a palavra-chave>"
   metaDescription: "<80 a 165, com a palavra-chave>"
   veredito: "<2 a 3 frases>"
   publicadoEm: "AAAA-MM-DD"
   autor: "<slug do autor>"
   faq: [{"pergunta": "…", "resposta": "…"}]
   geradoPorIA: true
   ---
   <corpo do comparativo em markdown, com ## intertítulos>
   ```
6. Marcar `feito` e salvar antes do próximo.

**Fim de cada sub-bloco de 10:** build + os dois conferidores, e:
> "**X de M** comparativos prontos e conferidos. Posso seguir com os próximos 10?"

**Fim do Bloco 2:** build + conferidores e o resumo final.

---

## Resumo final (uma vez, no fim)

- quantas reviews e quantos comparativos ficaram prontos, com a nota média do
  reviewer;
- os que `falhou` e por quê;
- resultado dos dois conferidores;
- registrar no `projeto.md`, em "Artigos Criados pela Suite", uma linha por
  ranking: `[data] | /<slug> — desdobrado: N reviews, M comparativos | status: rascunho no site`.
- lembrar: "Os textos vão ao ar junto com o ranking, quando você publicar no painel."

Fechar com duas linhas: `Onde estamos: …` e `Falta: …`.

---

## Continuar depois

`/ranqueado-desdobrar continuar [cliente]` → ler os arquivos de
`[PASTA]/desdobramento/`, achar o primeiro com item `pendente` e retomar do
bloco em que parou, **começando pela pergunta daquele bloco** (nunca seguir sem
a resposta do usuário).

## Limite atual

O painel ainda não mostra nem edita as reviews e os comparativos desdobrados (eles
ficam em `content/analises` e `content/comparativos`). Para mudar um texto, peça
ao Ranqueado; não edite à mão.
