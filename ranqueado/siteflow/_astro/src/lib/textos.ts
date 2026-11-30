/**
 * textos.ts — preenche os textos de página lidos de `site.textos` (config/site.ts).
 *
 * Os textos de chamada, título e descrição de seção das páginas do layout
 * moram no config, não no código da página — senão todo cliente nasce com as
 * frases do nicho da demonstração. Um texto pode citar dados do próprio config
 * com marcadores entre chaves:
 *
 *   {nome} {nomeBreve} {cidade} {uf} {anoFundacao} {anos}
 *
 * `{anos}` é calculado a partir de `anoFundacao` (anos de empresa no ano do build).
 * Quando o texto cita um marcador sem valor (ex: `{anos}` sem anoFundacao), vale
 * a `alternativa`, se houver; sem alternativa o marcador some.
 */

interface SiteComTextos {
  nome?: string
  nomeBreve?: string
  anoFundacao?: number | null
  nap?: { cidade?: string; uf?: string }
}

export function anosDeEmpresa(site: SiteComTextos): number | null {
  return site.anoFundacao ? new Date().getFullYear() - site.anoFundacao : null
}

function valores(site: SiteComTextos): Record<string, string> {
  const anos = anosDeEmpresa(site)
  return {
    nome:        site.nome ?? '',
    nomeBreve:   site.nomeBreve ?? site.nome ?? '',
    cidade:      site.nap?.cidade ?? '',
    uf:          site.nap?.uf ?? '',
    anoFundacao: site.anoFundacao ? String(site.anoFundacao) : '',
    anos:        anos ? String(anos) : '',
  }
}

const MARCADOR = /\{(nome|nomeBreve|cidade|uf|anoFundacao|anos)\}/g

export function texto(site: SiteComTextos, modelo: string | undefined, alternativa?: string): string {
  if (!modelo) return alternativa ? texto(site, alternativa) : ''
  const v = valores(site)
  const faltando = [...modelo.matchAll(MARCADOR)].some(m => !v[m[1]])
  if (faltando && alternativa !== undefined) return texto(site, alternativa)
  return modelo.replace(MARCADOR, (_, chave) => v[chave])
}
