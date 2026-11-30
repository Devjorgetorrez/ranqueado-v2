---
name: ranqueado-site
description: >
  Monta o site do blog do cliente com o SiteFlow (motor Astro + painel), dentro
  da pasta do cliente: escolhe o layout pelo modelo de monetização do
  projeto.md (Blog FDF → Veredito Reviews; Blog Discover → Lume), preenche com
  os dados do cliente, abre a prévia no navegador, abre o painel para gerenciar
  posts, produtos e comentários, e grava os artigos do /ranqueado escrever no
  site como rascunho. Use quando o usuário disser "ranqueado site", "criar o
  site do blog", "montar o blog", "ver a prévia", "abrir o painel",
  "colocar o artigo no site".
user-invokable: true
argument-hint: "<site | painel | gravar <arquivo>> [nome-do-cliente]"
license: Todos os direitos reservados (ver LICENSE)
---
# ranqueado-site — o site do blog com SiteFlow

O Ranqueado escreve. O SiteFlow é onde o texto mora: um site rápido (Astro), com
SEO técnico e dados estruturados prontos, e um painel para o cliente gerenciar
posts, produtos, rankings e comentários sem mexer em código.

Comandos:
- `/ranqueado-site site [cliente]` — cria (ou refaz) o site do cliente e abre a prévia
- `/ranqueado-site painel [cliente]` — abre o painel do site do cliente
- `/ranqueado-site gravar <arquivo> [cliente]` — grava um artigo aprovado no site, como rascunho

Exemplo, com a pasta de clientes aberta: `/ranqueado-site site meu-blog`.

### Qual cliente (`[PASTA]`) — decidir antes de tudo
O usuário abre UMA pasta (a pasta de clientes) e chama o cliente pelo nome.
1. Veio um nome no comando → `[PASTA]` = a subpasta com esse nome (aceite o nome
   sem acento, maiúscula ou espaço: "Meu Blog" = `meu-blog`). Não existe
   → liste as subpastas que têm `projeto.md` e pergunte qual.
2. Sem nome, e existe `projeto.md` na pasta aberta → `[PASTA]` = a pasta aberta.
3. Sem nome e sem `projeto.md` na pasta aberta → liste as subpastas com
   `projeto.md` numeradas e pergunte "Qual cliente?". Com uma só, use direto.

`[PASTA]` é sempre o caminho ABSOLUTO. Tudo do cliente fica dentro dela
(`[PASTA]/projeto.md`, `[PASTA]/site/`). O `.claude/launch.json` fica na pasta
ABERTA na sessão (é onde a ferramenta de prévia procura), com caminhos absolutos.

---

## Regras que não se negociam

1. **Nunca invente dado do cliente.** Nome do site, domínio, e-mail, redes,
   autor, razão social: tudo vem do `projeto.md` ou do usuário. O que não
   existir fica `[CAMPO]` e entra na lista de pendências do fim.
2. **Uma ação por resposta.** Um pedido ao usuário por vez.
3. **Blog não é negócio local: nunca peça foto.** Nada de foto da empresa,
   fachada, equipe, ambiente, depoimento ou "fotos do negócio". As fotos do blog
   são as dos produtos (Blog FDF, pela rotina do comando gravar) e as capas dos
   artigos. O que se pede do cliente é só a **identidade visual** (PASSO 5.5).
4. **Vocabulário do usuário.** Nada de build, porta, dist, frontmatter na
   conversa. Diga "a prévia está aberta neste endereço".
5. **Falha vira alerta.** Se um script falhar, pare e diga em uma frase o que
   falhou. Nunca siga adiante como se tivesse dado certo.
6. **Artigo entra sempre como rascunho** (`status: "rascunho"`). Quem publica
   é o usuário, no painel. Nunca publique sem aprovação humana.
7. **Layout só dos que existem.** Não existe "faça igual a este site".

---

## Onde fica o SiteFlow (`[SF]`)

Procure nesta ordem e use o primeiro que existir (pasta com `_astro/package.json`):
1. variável de ambiente `RANQUEADO_SITEFLOW`;
2. `~/.claude/ranqueado-siteflow` (onde o instalador coloca);
3. `ranqueado/siteflow` dentro da pasta do pacote, se a sessão estiver nela.

Nenhum dos três → pare: "O SiteFlow não está instalado. Rode o instalador do
Ranqueado de novo (install.ps1 no Windows)." Não improvise outra pasta.

Requisitos da máquina: Node.js 20+ e Python 3. Faltou algum → pare e diga qual.

---

## Escolha do layout — automática, pelo modelo do projeto.md

| Modelo de monetização (projeto.md) | Layout | Tema |
|---|---|---|
| Blog FDF | Veredito Reviews (review + afiliado: rankings, produtos, comparativos A vs B) | `tema-08` |
| Blog Discover | Lume (revista: home larga, rolagem infinita, FAQ, referências, comentários, "foi útil?") | `tema-09` |
| Blog Search, Site FDF, Site Money | ainda não há layout SiteFlow | — |

Sem layout para o modelo → diga: "Ainda não há layout de site para o modelo
[modelo]. Os artigos continuam saindo no formato do WordPress." e pare.
Nunca pergunte ao usuário qual layout: o modelo decide.

---

## `/ranqueado-site site` — criar o site e abrir a prévia

### PASSO 1 — Ler o projeto
Ler `[PASTA]/projeto.md`. Sem ele → "Rode `/ranqueado configurar` primeiro."
Pegar: nome do site, URL, nicho, modelo (campo "Modelo de monetização" ou
"Modelo(s) de monetização"), autor(es), e a seção `## Site SiteFlow` se já existir.
`[SLUG]` = nome do site em kebab-case.

Se o projeto.md tiver a seção `## Dados do Site`, ela responde tudo o que o site
pede: nome curto, slogan, descrição, e-mail, redes, razão social, categorias do
menu (na ordem), autor que assina e e-mail de login do painel. Use de lá e **não
pergunte nada** que já esteja nela. Só pergunte o que faltar, uma coisa por vez.

### PASSO 2 — Montar a cópia local
```bash
python "[SF]/scripts/preparar_site_local.py" --slug [SLUG] --tema [tema-08|tema-09] --destino "[PASTA]/site"
```
O script copia o motor para `[PASTA]/site/_astro/`, deixa só o layout escolhido, apaga
o conteúdo de demonstração e instala as dependências (a primeira vez demora
alguns minutos — rode em segundo plano e espere terminar). Saída sem `OK` → pare.

### PASSO 3 — Trocar os dados de demonstração pelos do cliente
O arquivo `[PASTA]/site/_astro/src/config/site.ts` sai com os dados FICTÍCIOS do layout
(Veredito Reviews / Lume). Troque cada campo pelo dado do `projeto.md`:

- `nome`, `nomeLongo`, `nomeBreve`, `slogan`, `descricao` — do projeto.md;
- `dominio` — a URL do site, com `https://` e sem barra no fim;
- `nap.email` — e-mail de contato; `redes` — só as que o cliente tem (lista
  vazia = o rodapé não mostra redes);
- `nav` e `navFooterColunas` — as categorias do cliente (no Blog FDF são as
  páginas pilar; no Lume, as editorias);
- textos de `home`, `sobre`, `metodologia`, `confianca`, `afiliados`,
  `avisoAfiliado` (Blog FDF) — reescreva no nicho do cliente, do mesmo tamanho;
- `legal` (privacidade e termos) — nome, e-mail e razão social do cliente.
- Lume (Blog Discover): o aviso de cookies sai sem anúncio. Se o projeto.md disser
  que o blog tem AdSense ou outro anúncio, trocar `cookieBanner.descricao` por
  "…para medir a audiência e exibir anúncios." e ACRESCENTAR no `legal` a categoria
  de cookie Marketing ("Exibir e medir anúncios", consentimento, parceiros de
  publicidade) e o destinatário "Parceiros de publicidade". Sem anúncio, não
  acrescentar nada: o layout já sai sem essas duas linhas.
- Procure também textos de demonstração fora do config (nos componentes do
  layout): "Lume", "lume.example", "Veredito", nichos da demonstração.

Dado que não existe no projeto.md → `[CAMPO]`. Depois, procure no arquivo inteiro
os nomes da demonstração ("Veredito", "veredito.example", "Lume", "lume.example",
"example.com"); sobrou algum → troque.

Crie também, em `[PASTA]/site/_astro/src/content/`:
- `categorias/<slug>.md` — uma por categoria do menu (`nome`, `descricao`; no
  Blog FDF o corpo é o texto da página pilar);
- `autores/<slug>.md` — o autor do projeto.md (nome, cargo, bio, redes).
  Sem autor no projeto.md → pergunte o nome de quem assina (uma pergunta só).

### PASSO 4 — Conferir antes de mostrar
```bash
npm --prefix "[PASTA]/site/_astro" run build
python "[SF]/scripts/validar_dados_estruturados.py" --dist "[PASTA]/site/_astro/dist"
```
Build com erro ou validador com erro → corrija e rode de novo. Nunca mostre a
prévia com erro.

### PASSO 5 — Abrir a prévia
**Portas do Ranqueado: prévia 4341, painel 3241.** São diferentes das do Link
Flow (4321 e 3210) de propósito: se as duas ferramentas rodarem na mesma máquina,
o endereço nunca pode mostrar o site de outro projeto.
Antes de abrir, confira se a porta está livre (`netstat -ano | findstr :4341` no
Windows, `lsof -i :4341` no Mac/Linux). Ocupada por outro site → NÃO use, nem
pare o processo de outro projeto: use a próxima livre (4342, 4343…) e diga ao
usuário o endereço certo. Depois de abrir, confira que a página mostra o NOME
DESTE BLOG antes de mandar o endereço.

Criar (ou atualizar) `.claude/launch.json` da pasta aberta na sessão com:
```json
{ "name": "previa-blog", "runtimeExecutable": "npm",
  "runtimeArgs": ["--prefix", "[PASTA]/site/_astro", "run", "dev", "--", "--port", "4341", "--host", "127.0.0.1"],
  "port": 4341 }
```
e abrir com a ferramenta de prévia. Mostrar ao usuário:
> "A prévia do seu blog está aberta em http://127.0.0.1:4341. Só você vê esse
> endereço. Olhe com calma e me diga o que quer mudar."

### PASSO 5.5 — Identidade visual (um pedido só)
Logo depois de mostrar a prévia, na MESMA mensagem, pedir a identidade visual:
> "Para o blog ficar com a cara da sua marca, me mande:
> 1. a **logo** (arquivo PNG com fundo transparente ou SVG; se tiver, a versão
>    clara para fundo escuro);
> 2. as **cores** da marca: a principal e a de destaque (código tipo #1C2433, ou
>    uma imagem do manual da marca). Se não tiver, eu mantenho as do layout.
> Se ainda não tem logo, pode seguir sem: o nome do blog aparece escrito no lugar."

Pule o que o `projeto.md` (seção `## Dados do Site` ou `## Identidade Visual`) já
trouxer. Nunca peça foto (regra 3).

Ao receber:
- **Logo** → copiar para `[PASTA]/site/_astro/public/logo.<ext>` e preencher
  `logo: { src: '/logo.<ext>', alt: '<nome do blog>' }` no `config/site.ts`.
  Gerar dela o `favicon` (PNG 512×512 em `public/favicon.png`, quadrado, com
  margem) e usar a logo também em `ogImagem` se não houver imagem de
  compartilhamento própria.
- **Cores** → trocar `--color-primary` e `--color-accent` (e `--color-primary-ink`,
  branco ou preto conforme o contraste) no bloco `html[data-tema="tema-0X"]` de
  `[PASTA]/site/_astro/src/styles/tokens.css`. Conferir contraste do texto
  sobre a cor principal (mínimo 4,5:1); se não passar, avisar e sugerir um tom
  mais escuro da mesma cor.
- Não mexer em fonte nem em layout: a identidade entra pela logo e pelas cores.

Grave no `projeto.md`, seção `## Identidade Visual`: logo (arquivo), cores
(principal e destaque) ou "cores do layout".

### PASSO 6 — Ajustar até aprovar
Ajuste o que o usuário pedir (textos, categorias, cores dentro do layout).
Aprovação é uma frase clara ("aprovado", "pode seguir"). Elogio vago não aprova.

Ao aprovar, gravar no `projeto.md`:
```
## Site SiteFlow
- layout: tema-08 (Veredito Reviews) | tema-09 (Lume)
- pasta: [PASTA]/site
- visual_aprovado: sim · [data]
- painel: local (http://localhost:3241)
- pendências: [só os campos [CAMPO] que sobraram e a logo/cores, se faltarem — nunca foto]
```

Fechar com duas linhas:
`Onde estamos: …` e `Falta para o próximo passo: …`

---

## `/ranqueado-site painel` — abrir o painel

O painel é um só por máquina (`[SF]/painel`) e abre o site de `[PASTA]`.

1. Sem `[PASTA]/site/_astro` → "Primeiro monte o site: `/ranqueado-site site`."
2. Sem `[SF]/painel/node_modules` → `npm --prefix "[SF]/painel" install` (uma vez).
3. Sem `[SF]/painel/.env.local` → copiar `.env.example` para `.env.local` e
   trocar `NEXTAUTH_SECRET` e `PAINEL_API_KEY` por valores aleatórios
   (`openssl rand -hex 32` ou `python -c "import secrets;print(secrets.token_hex(32))"`)
   e `NEXTAUTH_URL` por `http://localhost:3241`.
4. Acrescentar ao `.claude/launch.json` da pasta aberta (caminhos ABSOLUTOS; serve
   para Windows, Mac e Linux, e aguenta pasta com espaço no nome):
   `{ "name": "painel-blog", "runtimeExecutable": "node", "runtimeArgs": ["[SF]/scripts/abrir_painel.cjs", "[PASTA]/site", "[SLUG]"], "port": 3241 }`
   e abrir com a ferramenta de prévia. Não use `cmd /c set ...&&`: quebra quando
   o caminho tem espaço (ex.: "Meus Documentos").
5. **Primeiro acesso** (sem `[PASTA]/site/usuarios.json`): criar o administrador pela
   rota de primeiro acesso do painel, com a chave `PAINEL_API_KEY` do `.env.local`:
   ```bash
   curl -s -X POST http://localhost:3241/api/usuarios \
     -H "Content-Type: application/json" -H "x-api-key: [PAINEL_API_KEY]" \
     -d '{"nome":"[nome do autor]","email":"[e-mail do usuário]","senha":"[senha gerada]","papel":"administrador"}'
   ```
   O e-mail vem do usuário (pergunte, se não estiver no projeto.md). A senha é
   gerada na hora (14 caracteres aleatórios), mostrada UMA vez na resposta e
   nunca gravada em arquivo. Peça para trocar no primeiro acesso.
6. Mostrar: "O painel está aberto em http://localhost:3241. Entre com [e-mail]
   e a senha provisória acima."

O que o painel mostra depende do layout: no Blog FDF, Posts, Produtos (nota,
preço, link de afiliado, prós e contras, ficha) e o quadro Ranking dentro do
post; no Lume, Posts com linha fina, resposta rápida e referências, Comentários
para aprovar e o quadro "Este conteúdo foi útil?" na tela inicial.

---

## `/ranqueado-site gravar <arquivo>` — artigo aprovado vai para o site

Chamado pelo orquestrador no PASSO 6 do `/ranqueado escrever` quando o
projeto.md tem `## Site SiteFlow`. Também pode ser chamado à mão.

Converte o artigo JÁ APROVADO pelo reviewer (não reescreve, não muda o texto)
para o formato que o site e o painel leem e salva como rascunho.

### Formato que o painel entende (vale para tudo abaixo)
- Um arquivo `.md` por item, com cabeçalho entre `---`.
- **Uma linha por campo**: `campo: "valor"`. Texto sempre entre aspas duplas.
- **Listas e objetos em JSON numa linha só**:
  `faq: [{"pergunta": "…", "resposta": "…"}]`. Nunca YAML em bloco.
- Nome do arquivo = slug do artigo = palavra-chave com traço
  (`melhor-air-fryer.md`).
- `titulo` até 70 caracteres (Blog FDF) ou 110 (Lume). No Lume, título com mais de
  70 pede também `seoTitle` (até 70), que vai para a aba do navegador e o Google.
- `metaDescription` de 80 a 165 caracteres: fora disso o site não aceita publicar.
- Imagens: caminho público (`/midia/...`) ou URL absoluta. No Lume, capa com
  1200 px de largura ou mais (exigência do Discover).

### Blog FDF (tema-08) — `[PASTA]/site/_astro/src/content/`

**Post** em `posts/<slug>.md`:
```
---
titulo: "Melhor air fryer de 2026: 5 modelos comparados"
metaDescription: "…"
publicadoEm: "AAAA-MM-DD"
categoria: "<slug da categoria>"
tipo: "ranking"            ← ranking | comparativo | review | guia
status: "rascunho"
kwPrimaria: "melhor air fryer"
imagemCapa: "…"
imagemCapaAlt: "…"
resumo: "…"
autor: "<slug do autor>"
produtos: [{"produto": "<slug-do-produto>", "selo": "Melhor no geral"}, …]   ← ordem = ranking
tabelaAtributos: ["Capacidade", "Potência", "Garantia"]   ← colunas da tabela comparativa (rótulos da ficha)
tituloLista: "As 5 melhores air fryers em detalhe"
comparativos: [{"a": "<produto>", "b": "<produto>", "veredito": "…"}]
faq: [{"pergunta": "…", "resposta": "…"}]
---
Introdução (3 parágrafos ou mais)

<!-- produtos -->

Resto do artigo (guia de compra, como escolher…)
```
O site monta sozinho, nesta ordem: H1, introdução, tabela rápida (botão vai
direto para o link de afiliado), tabela comparativa, H2 da lista e os blocos de
produto. Por isso o corpo do post NÃO repete tabelas nem blocos de produto: o
que vem do redator nesses trechos vira dado dos arquivos de produto.

**Produto** em `produtos/<slug>.md` (um por produto do ranking; se já existir,
atualize só preço, oferta e data):
```
---
nome: "…"
marca: "…"
categoria: "<slug da categoria>"
imagem: "…"
imagemAlt: "…"
nota: 9.1
criterios: [{"nome": "…", "nota": 9.0, "texto": "…"}]
preco: "R$ 499,00"
loja: "Amazon"
linkAfiliado: "https://…"
resumo: "…"
melhorPara: "…"
pros: ["…"]
contras: ["…"]
ficha: [{"rotulo": "Capacidade", "valor": "5 L"}]
metaDescription: "…"
publicadoEm: "AAAA-MM-DD"
autor: "<slug do autor>"
status: "rascunho"
---
Descrição do produto: 3 a 4 parágrafos (é o texto do bloco no ranking e da página de review).
```
Preço, link de afiliado e ficha vêm dos dados que o planejamento trouxe da loja e
dos links que o usuário mandou na PARADA 1. Faltou → `[CAMPO]` e o produto fica em
rascunho.

**Foto do produto — rotina obrigatória (nunca deixar `imagem: ""`):**
Para cada produto com link de afiliado, nesta ordem:
1. Abrir o link no navegador (Claude in Chrome; se não estiver disponível, o
   navegador do app), como uma pessoa abriria, e ler o endereço da foto principal:
   ```js
   (() => { const ld=[...document.querySelectorAll('script[type="application/ld+json"]')].flatMap(s=>{try{const j=JSON.parse(s.textContent);return [].concat(j['@graph']||j)}catch{return[]}}).find(n=>[].concat(n['@type']).includes('Product'));
     const i=ld&&[].concat(ld.image)[0]; return (typeof i==='object'?i?.url:i) || document.querySelector('#landingImage')?.dataset.oldHires || document.querySelector('.ui-pdp-image')?.dataset.zoom || document.querySelector('meta[property="og:image"]')?.content || '' })()
   ```
2. Baixar e padronizar:
   ```bash
   python "[SF]/scripts/baixar_imagem_produto.py" --imagem "<endereço da foto>" --slug <slug-do-produto> --midia "[PASTA]/site/midia"
   ```
   Toda foto sai **quadrada (1000×1000), WebP, fundo branco, produto
   centralizado** e sem sobra de fundo, para que no ranking todas fiquem do mesmo
   tamanho e alinhadas. A linha `IMAGEM=/midia/produtos/<slug>.webp` da saída vai
   no campo `imagem`; `imagemAlt` = "Foto do produto <nome>".
3. Loja que abre sem pedir verificação também aceita o atalho direto:
   `--url "<link>"` no lugar de `--imagem` (o script lê a página e acha a foto).
4. **Conferir a foto antes de usar.** Abrir o arquivo gerado e ver se é MESMO o
   produto (modelo e cor certos). Logo da marca, banner, selo, foto de caixa
   genérica ou de outro modelo → descartar e ir para o passo 5. O script não sabe
   distinguir isso: quem confere é você.
5. **A loja do link não deu a foto (captcha, login, página sem foto, código 2 ou
   foto errada)? Procure em outra fonte antes de desistir**, sempre no navegador,
   sempre o MESMO modelo, nesta ordem:
   a. o site oficial do fabricante (página do produto);
   b. outra loja grande que venda o mesmo modelo: Amazon, Mercado Livre,
      Magazine Luiza, Americanas, Kabum;
   c. uma busca de imagens com o nome exato do modelo, abrindo a página de onde a
      foto vem e conferindo que é o produto.
   Achou → passo 2 com `--imagem`. A foto de outra fonte serve para a foto; o
   botão "Confira o preço" continua apontando para o link de afiliado do usuário.
   Nunca contornar captcha nem login em nenhuma dessas fontes.
6. Nem assim? Juntar esses produtos e pedir ao usuário, numa mensagem só: "Não
   achei a foto destes produtos: [lista]. Me mande a foto (arquivo) ou o endereço
   da imagem de cada um." Arquivo recebido → padronizar com
   `--arquivo "<arquivo>" --slug <slug> --midia "[PASTA]/site/midia"`. Enquanto
   não chegar, o produto fica em rascunho e o número do título ("10 modelos")
   precisa bater com os produtos que aparecem: avise o usuário.
7. Nunca usar foto de banco (Unsplash, Pexels), foto de outro produto ou de outra
   versão (pote de outro tamanho) como foto do produto.

### Blog Discover (tema-09) — `[PASTA]/site/_astro/src/content/posts/<slug>.md`
```
---
titulo: "…"                 ← até 110 caracteres
subtitulo: "…"              ← linha fina
metaDescription: "…"
publicadoEm: "AAAA-MM-DD"
categoria: "<slug da editoria>"
autor: "<slug do autor>"
tags: ["…", "…"]
imagemCapa: "…"             ← 1200 px de largura ou mais
imagemCapaAlt: "…"
imagemCredito: "…"             ← só "Autor/Banco"; o layout já escreve "Foto:" antes
kwPrimaria: "…"               ← palavra-chave/ângulo do planejamento (o conferidor usa)
resumo: "…"
seoTitle: "…"               ← até 70; obrigatório se o titulo passar de 70
respostaRapida: {"pergunta": "…", "resposta": "…"}   ← opcional
status: "rascunho"
faq: [{"pergunta": "…", "resposta": "…"}]                 ← opcional
referencias: [{"titulo": "…", "url": "https://…", "fonte": "…"}]   ← opcional
---
Corpo em markdown (## para os intertítulos; sem H1 no corpo).
```
No Lume não há bloco de relacionados: a rolagem infinita já puxa os próximos.

**Conversão do que o `redator-discover` entrega:** ele entrega um `.md` em formato
fixo (titulo, seoTitle, subtitulo, metaDescription, kwPrimaria, tags, imagemCapa,
imagemCapaAlt, imagemCredito, referencias no cabeçalho e o corpo com um `# H1` na
1ª linha). Para gravar: copiar os campos do cabeçalho como estão, acrescentar
`publicadoEm`, `categoria`, `autor`, `resumo` (= subtitulo, se não houver outro) e
`status: "rascunho"`, e **tirar a linha `# H1` do corpo** (o site já mostra o
titulo; o H1 só existia para o `checker-discover`). Se o crédito vier com "Foto:",
tirar o "Foto:".

### Um ranking gera outras páginas (Blog FDF)
Cada ranking publicado gera sozinho, pelo molde do layout:
- **uma página de review para cada produto** (`/<slug-do-produto>`), com nota,
  prós, contras, ficha, onde comprar e FAQ do produto;
- **uma página "A vs B" para TODO par de produtos do ranking**
  (`/<a>-vs-<b>`; 10 produtos = 45 comparações), indexável e no sitemap. Os
  pares que o redator declarou em `comparativos:` usam o veredito dele; os
  outros usam um veredito montado pelos dados (nota, critérios, preço,
  "melhor para"). Produto em rascunho fica fora das comparações.
- Enquanto o ranking não é **desdobrado**, a review repete o texto do bloco do
  ranking e a comparação usa o texto do molde: o conferidor acusa "texto
  repetido". A skill `ranqueado-desdobrar` escreve os textos originais
  (`content/analises/<produto>.md` e `content/comparativos/<a>-vs-<b>.md`), e o
  molde passa a usá-los sozinho.

**Padrão de SEO — vale para ranking, review e comparação, sem exceção:**
palavra-chave no title, na meta description, no H1, no 1º parágrafo, no 1º e no
último H2, densidade de 0,5% a 1% no texto corrido e alt em todas as imagens
(a foto principal com a palavra-chave). Palavra-chave de cada página:
ranking = `kwPrimaria` do post; review = `kwPrimaria` do produto (vazio = nome
do produto); comparação = "<Produto A> vs <Produto B>". O molde garante as
posições; a densidade depende do texto: a descrição de cada produto precisa de
3 a 4 parágrafos, **300 palavras ou mais**, abrindo com o nome do produto e
citando-o de 2 a 3 vezes no total.

### Depois de gravar
0. Prévia já aberta antes de gravar um post NOVO pode responder "página não
   encontrada" para ele: reinicie a prévia (pare e abra de novo) antes de conferir.
1. `npm --prefix "[PASTA]/site/_astro" run build`, o validador de dados
   estruturados e o conferidor do padrão de SEO:
   ```bash
   python "[SF]/scripts/checar_padrao_seo.py" --dist "[PASTA]/site/_astro/dist"
   ```
   O conferidor só olha páginas publicadas: para conferir um rascunho, rode com
   ele publicado na prévia e volte para rascunho depois. ERRO no ranking →
   devolver ao redator (densidade, 1º parágrafo); AVISO de densidade numa review
   → a descrição daquele produto está curta: pedir ao redator para completar.
2. Registrar no `projeto.md`, em "Artigos Criados pela Suite":
   `[data] | /slug — Título | status: rascunho no site`.
3. Avisar: "O artigo está no painel como rascunho, em Posts. Revise e publique
   por lá quando quiser."

---

## Publicação na internet

Colocar o site no ar (domínio, servidor, SSL, painel online) ainda não faz
parte desta skill. Se o usuário pedir, diga: "Publicar o blog na internet é o
próximo passo e ainda não está disponível no Ranqueado. A prévia e o painel
funcionam no seu computador." Não improvise hospedagem.
