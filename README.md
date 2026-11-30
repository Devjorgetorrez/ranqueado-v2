# Ranqueado V2

Suite de criação de conteúdo SEO para o Claude Code, agora com site próprio.

Escreve artigos e páginas otimizados para Blog FDF, Blog Search, Blog Discover, Site FDF
e Site Money, com paradas de aprovação, gates de qualidade e detecção de texto de IA em
português. Para Blog FDF e Blog Discover, monta também o blog pronto (SiteFlow), com
painel para gerenciar posts, produtos e comentários.

---

## Instalação

1. Baixe o Ranqueado V2 (no GitHub: botão **Code → Download ZIP**) e descompacte em qualquer pasta.
2. Instale:
   - **Windows:** clique com o botão direito em `install.ps1` → "Executar com PowerShell".
   - **Mac / Linux:** no Terminal, dentro da pasta, rode `bash install.sh`.
3. O instalador coloca os agentes, as skills, os scripts de conferência e o SiteFlow na
   pasta do Claude (`~/.claude`). Leva alguns minutos na primeira vez (instala o painel).
4. Crie uma pasta só para os seus clientes (por exemplo, `Meus Blogs`), abra o Claude
   Code nela e digite `/ranqueado`.

Não trabalhe dentro da pasta do pacote: ela é só para instalar.

---

## Requisitos

- Claude Code instalado e conta Claude Pro ou superior
- Python 3 (para os gates de qualidade): `winget install Python.Python.3.12` no Windows
- Node.js LTS (para o site e o painel): nodejs.org

---

## Primeiro uso, em 4 passos

1. `/ranqueado configurar` — entrevista do cliente, uma pergunta por vez. Na pergunta de
   onde publicar, escolha **(d) site do próprio Ranqueado (SiteFlow)** para ganhar o blog.
2. `/ranqueado-site site` — monta o blog e abre a prévia em `http://127.0.0.1:4341`.
3. `/ranqueado escrever "melhor air fryer"` — pesquisa, estrutura e escreve, com 3 paradas
   para você aprovar. No Blog FDF, pede o seu link de afiliado de cada produto.
4. `/ranqueado-site painel` — abre o painel em `http://localhost:3241`, onde você revisa e
   publica. Tudo entra como rascunho: nada vai ao ar sem você.

---

## Comandos

| Comando | O que faz |
|---------|-----------|
| `/ranqueado` | Menu principal: mostra todos os comandos |
| `/ranqueado configurar` | Cadastra o cliente (tom de voz, concorrentes, onde publica) |
| `/ranqueado escrever` | Escreve um artigo com o processo completo |
| `/ranqueado-site` | Monta o blog (SiteFlow), abre a prévia e o painel, grava artigos |
| `/ranqueado-desdobrar` | Depois de um ranking do Blog FDF: escreve a review de cada produto e cada comparativo "A vs B", em blocos |
| `/ranqueado-analisar` | Analisa um artigo existente (nota de 0 a 100) |
| `/ranqueado-brief` | Briefing completo para um novo artigo |
| `/ranqueado-reescrever` | Reescreve um artigo com SEO otimizado |
| `/ranqueado-atualizar` | Atualiza um artigo desatualizado |
| `/ranqueado-calendario` | Calendário editorial |
| `/ranqueado-cluster` | Planeja um topic cluster completo |

---

## Modelos suportados

| Modelo | Para quem | Site pronto |
|--------|-----------|-------------|
| Blog FDF | Review + afiliado (Amazon, Mercado Livre) | Sim — layout Veredito |
| Blog Discover | Blog editorial para o Google Discover | Sim — layout Lume |
| Blog Search | Artigos informativos e guias | Texto para WordPress |
| Site FDF Local | Páginas de serviço local | Texto para WordPress |
| Site FDF Infoproduto | Páginas de venda de curso | Texto para WordPress |

---

## O que é novo no V2

- **Site próprio (SiteFlow):** blog rápido, com SEO técnico e dados estruturados, e painel
  para gerenciar posts, produtos, rankings e comentários.
- **Um ranking vira dezenas de páginas:** cada produto ganha a sua review e cada par de
  produtos ganha a sua comparação "A vs B", todas com texto original e padrão de SEO.
- **Foto oficial de cada produto**, padronizada, e o seu link de afiliado em cada botão.
- **Conferência automática** do padrão de SEO e de texto repetido entre páginas.

---

## Limites desta versão

- Publicar o blog na internet (domínio e servidor) ainda não faz parte do Ranqueado: a
  prévia e o painel rodam no seu computador.
- O painel ainda não edita as reviews e os comparativos desdobrados.

---

## Suporte

jorge.torrez@publicon.com.br

---

## Licença

Todos os direitos reservados. Você pode instalar e usar nos seus projetos e nos dos seus
clientes; não pode vender, redistribuir nem publicar o Ranqueado. Veja o arquivo `LICENSE`.
