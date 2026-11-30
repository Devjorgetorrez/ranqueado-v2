# Ranqueado V2 (versão 2.0)

Suite de criação de conteúdo SEO — Blog FDF, Blog Search, Site FDF, Site Money e Blog Discover.

## Como usar

Digite `/ranqueado` para ver todos os comandos disponíveis.

## Comandos disponíveis

| Comando | O que faz |
|---------|-----------|
| `/ranqueado` | Menu principal |
| `/ranqueado-analisar` | Analisa artigo existente — score 0–100 |
| `/ranqueado-brief` | Cria briefing completo para novo artigo |
| `/ranqueado-reescrever` | Reescreve artigo com SEO otimizado |
| `/ranqueado-atualizar` | Atualiza artigo desatualizado |
| `/ranqueado-calendario` | Cria calendário editorial |
| `/ranqueado-cluster` | Planeja topic cluster completo |
| `/ranqueado-configurar` | Configura tom de voz e dados do cliente |
| `/ranqueado-desdobrar` | Depois de um ranking do Blog FDF: escreve em blocos a review de cada produto e cada comparativo "A vs B" |
| `/ranqueado-site` | Monta o site do blog (SiteFlow), abre a prévia e o painel, grava artigos como rascunho |

## Instruções para o Claude Code

Esta pasta é o pacote de instalação: rode `install.ps1` (Windows) ou `bash install.sh`
(Mac e Linux) e trabalhe numa pasta sua, fora daqui. Os arquivos ficam em:

1. Skills (orquestrador, referências e templates): `ranqueado/skills/`
2. Agentes: `ranqueado/agents/`
3. Scripts de conferência: `ranqueado/scripts/`
4. Site do blog e painel: `ranqueado/siteflow/`

O sistema detecta automaticamente o modelo de monetização pela palavra-chave e roteia para o redator correto.

## Modelos suportados

- **Blog FDF** — review + afiliado Amazon/Mercado Livre
- **Blog Search** — artigos informativos e guias
- **Site FDF Local** — páginas de serviço local
- **Site FDF Infoproduto** — páginas de venda de curso
- **Blog Discover** — artigos para Google Discover

## Site do blog — SiteFlow

Para Blog FDF e Blog Discover, o Ranqueado monta o site do cliente com o SiteFlow
(motor Astro + painel), na pasta `site/` do cliente. O código fica em `ranqueado/siteflow/`
e o instalador copia para `~/.claude/ranqueado-siteflow/`. Tudo pela skill `ranqueado-site`:

- Blog FDF → layout Veredito Reviews (`tema-08`): rankings, produtos, comparativos A vs B.
- Blog Discover → layout Lume (`tema-09`): rolagem infinita, FAQ, referências, comentários.
- Blog Search, Site FDF e Site Money ainda não têm layout de site.
- Artigo aprovado entra no site sempre como rascunho; quem publica é o usuário, no painel.
- Publicar o site na internet ainda não faz parte do Ranqueado: prévia e painel rodam no computador.

## Suporte

jorge.torrez@publicon.com.br
