/**
 * lib/fdf.ts — regras do Blog FDF (tema-08, produto Ranqueado).
 *
 * Não chama getCollection nem importa o config: recebe tudo pronto. Assim
 * funciona igual antes e depois do promover_tema.py (que só reescreve
 * pages/, components/paginas/, o config e o layout).
 */
import { createMarkdownProcessor } from '@astrojs/markdown-remark'

/* eslint-disable @typescript-eslint/no-explicit-any */

let processador: Awaited<ReturnType<typeof createMarkdownProcessor>> | undefined

/** Markdown -> HTML, com o mesmo processador do Astro. */
export async function mdParaHtml(md: string | undefined): Promise<string> {
  const texto = (md ?? '').trim()
  if (!texto) return ''
  processador ??= await createMarkdownProcessor()
  const r = await processador.render(texto)
  return r.code
}

/** Marcador opcional que separa a introdução do resto do ranking. */
export const MARCADOR_PRODUTOS = '<!-- produtos -->'

/**
 * Divide o corpo do ranking em introdução (antes da tabela) e resto (depois
 * da lista de produtos). Com o marcador `<!-- produtos -->`, divide nele.
 * Sem o marcador, a introdução é tudo o que vem antes do primeiro `## `.
 */
export function dividirCorpo(corpo: string | undefined): { intro: string; resto: string } {
  const texto = corpo ?? ''
  const i = texto.indexOf(MARCADOR_PRODUTOS)
  if (i >= 0) return { intro: texto.slice(0, i), resto: texto.slice(i + MARCADOR_PRODUTOS.length) }
  const m = texto.match(/^##\s/m)
  if (!m || m.index === undefined) return { intro: texto, resto: '' }
  return { intro: texto.slice(0, m.index), resto: texto.slice(m.index) }
}

/** Junta prefixo de rota e caminho sem gerar '//'. rota('/tema-08','x') -> '/tema-08/x'; rota('/','x') -> '/x'. */
export function rota(prefixo: string, ...partes: string[]): string {
  const p = [prefixo, ...partes].join('/').replace(/\/{2,}/g, '/')
  return p.length > 1 ? p.replace(/\/$/, '') : p
}

/** Nota com uma casa e vírgula: 9.4 -> "9,4". */
export function fmtNota(n: number | undefined): string {
  return (n ?? 0).toFixed(1).replace('.', ',')
}

/** Rótulo verbal da nota, para leitor de tela e para o selo. */
export function rotuloNota(n: number): string {
  if (n >= 9.5) return 'Excepcional'
  if (n >= 9) return 'Excelente'
  if (n >= 8) return 'Muito bom'
  if (n >= 7) return 'Bom'
  return 'Regular'
}

/** Slug da página comparativa: /<a>-vs-<b>. */
export function slugComparativo(a: string, b: string): string {
  return `${a}-vs-${b}`
}

/** Valor de um atributo da ficha técnica pelo rótulo (sem diferenciar maiúsculas). */
export function valorFicha(ficha: { rotulo: string; valor: string }[] | undefined, rotulo: string): string {
  const alvo = rotulo.trim().toLowerCase()
  return ficha?.find((f) => f.rotulo.trim().toLowerCase() === alvo)?.valor ?? '—'
}

/** Data AAAA-MM-DD -> "6 de novembro de 2026". */
export function fmtData(iso: string | undefined): string {
  if (!iso) return ''
  return new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
    .format(new Date(iso + 'T12:00:00'))
}

/** Link de afiliado: abre em nova aba e é marcado como patrocinado (Google pede rel="sponsored"). */
export const REL_AFILIADO = 'sponsored nofollow noopener'

/** Lista dos comparativos declarados nos rankings, sem par repetido e só com produtos que existem. */
export function comparativosDeclarados(
  posts: { data: { comparativos?: { a: string; b: string; veredito?: string }[]; produtos?: { produto: string }[]; tipo?: string; categoria?: string } ; id: string }[],
  slugsProdutos: Set<string>,
) {
  /* Ranqueado: TODO par de produtos de um ranking vira uma página "A vs B"
     indexável (decisão do produto).
     1º os pares que o redator declarou em `comparativos:` (com o veredito dele);
     2º todos os outros pares da lista `produtos:` do ranking, na ordem do ranking,
     com veredito montado pelos dados (nota por critério). Produto fora do ar
     (rascunho) fica de fora, então nenhum link aponta para página que não existe. */
  const vistos = new Set<string>()
  const lista: { a: string; b: string; veredito?: string; ranking: string }[] = []
  for (const p of posts) {
    for (const c of p.data.comparativos ?? []) {
      const chave = [c.a, c.b].sort().join('|')
      if (vistos.has(chave)) continue
      if (!slugsProdutos.has(c.a) || !slugsProdutos.has(c.b)) {
        console.error(`fdf: comparativo ${c.a} vs ${c.b} em "${p.id}" cita produto que não existe ou está fora do ar — ignorado.`)
        continue
      }
      vistos.add(chave)
      lista.push({ ...c, ranking: p.id })
    }
  }
  for (const p of posts) {
    const ids = (p.data.produtos ?? []).map((x) => x.produto).filter((id) => slugsProdutos.has(id))
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const chave = [ids[i], ids[j]].sort().join('|')
        if (vistos.has(chave)) continue
        vistos.add(chave)
        lista.push({ a: ids[i], b: ids[j], ranking: p.id })
      }
    }
  }
  return lista
}

/** Padrão de SEO do Ranqueado (vale para ranking, review e comparação):
 *  palavra-chave no title, na meta description, no H1, no 1º parágrafo, no 1º
 *  e no último H2 e no alt das imagens. `contemKw` compara sem diferenciar
 *  maiúscula/acento, para o molde só completar o que faltar. */
export function semAcento(t: string): string {
  return t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}
export function contemKw(texto: string | undefined, kw: string): boolean {
  return !!texto && semAcento(texto).includes(semAcento(kw))
}

/** Produto pode ir ao ar? Mesma lista de status de lib/publicacao.ts. */
export function produtoNoAr(p: { data: { status?: string } }): boolean {
  return !['rascunho', 'revisao', 'revisão', 'agendado', 'lixeira']
    .includes(String(p.data.status ?? '').trim().toLowerCase())
}

/**
 * <title> que cabe no Google: começa pela parte principal e só acrescenta os
 * complementos (": qual é melhor?", " — Nome do Site") enquanto couber em `max`.
 */
export function montarTitulo(principal: string, complementos: string[], max = 62): string {
  let t = principal.trim()
  for (const c of complementos) if ((t + c).length <= max) t += c
  return t
}

/** Caminho do site -> URL absoluta (dados estruturados não aceitam "/x.svg"). */
export function abs(dominio: string, caminho?: string): string | undefined {
  if (!caminho) return undefined
  if (/^https?:\/\//i.test(caminho)) return caminho
  return `${dominio.replace(/\/+$/, '')}/${caminho.replace(/^\/+/, '')}`
}

/** "R$ 1.499,00" -> "1499.00" (formato que o schema.org pede em `price`). */
export function precoNumero(preco?: string): string | undefined {
  const s = String(preco ?? '').replace(/[^\d,]/g, '')
  if (!s) return undefined
  const [inteiro, cent = '00'] = s.split(',')
  return `${inteiro}.${cent.padEnd(2, '0').slice(0, 2)}`
}

/**
 * Organização (o site) e WebSite — entram no @graph de TODAS as páginas
 * (Tema08Base), para que todo `publisher`/`isPartOf` com @id aponte para um
 * nó que existe na própria página.
 */
export function nosDoSite(site: any) {
  const d = site.dominio
  const redes = (site.redes ?? []).map((r: any) => r?.href).filter(Boolean)
  const logo = abs(d, site.logo?.src)
  return [
    {
      '@type': 'Organization', '@id': `${d}/#organization`, name: site.nome, url: `${d}/`,
      ...(site.descricao ? { description: site.descricao } : {}),
      ...(logo ? { logo: { '@type': 'ImageObject', url: logo } } : {}),
      ...(site.nap?.email ? { email: site.nap.email } : {}),
      ...(redes.length ? { sameAs: redes } : {}),
    },
    {
      '@type': 'WebSite', '@id': `${d}/#website`, url: `${d}/`, name: site.nome, inLanguage: 'pt-BR',
      publisher: { '@id': `${d}/#organization` },
    },
  ]
}

/** Autor no JSON-LD: a pessoa, ou o próprio site quando o texto não tem autor. */
export function autorJsonLd(autor: { nome: string; href?: string; sameAs?: string[]; cargo?: string; foto?: string } | null | undefined, dominio: string) {
  if (!autor) return { '@id': `${dominio}/#organization` }
  return {
    '@type': 'Person', name: autor.nome,
    ...(autor.href ? { '@id': `${dominio}${autor.href.replace(/\/$/, '')}/#person`, url: `${dominio}${autor.href}` } : {}),
    ...(autor.cargo ? { jobTitle: autor.cargo } : {}),
    ...(autor.foto ? { image: abs(dominio, autor.foto) } : {}),
    ...(autor.sameAs?.length ? { sameAs: autor.sameAs } : {}),
  }
}

/**
 * Nó Product com Review (nota 0-10, prós e contras) e ofertas. Serve para a
 * review, para cada item do ranking e para o comparativo. Regras do Google
 * para "review snippet" de produto: avaliação de terceiro (este site não vende
 * o produto), autor obrigatório, nota com escala explícita.
 */
/**
 * Lojas do produto, com a principal primeiro: preço/loja/link de afiliado do
 * produto (o que o painel chama de "Onde comprar") e depois as outras lojas,
 * sem repetir a principal. Mesma regra no site e no JSON-LD.
 */
export function ofertasDoProduto(d: { preco?: string; loja?: string; linkAfiliado?: string; ofertas?: { loja: string; preco: string; link: string }[] }) {
  const principal = d.linkAfiliado ? { loja: d.loja ?? '', preco: d.preco ?? '', link: d.linkAfiliado } : null
  const outras = (d.ofertas ?? []).filter((o) => !principal || o.loja.trim().toLowerCase() !== principal.loja.trim().toLowerCase())
  return principal ? [principal, ...outras] : outras
}

export function produtoJsonLd(p: any, dominio: string, autor: any, temReview = true) {
  const d = p.data
  const pagina = `${dominio}/${p.id}/`
  const ofertas = ofertasDoProduto(d)
    .map((o: any) => {
      const valor = precoNumero(o.preco)
      return {
        '@type': 'Offer',
        url: o.link,
        ...(valor ? { price: valor, priceCurrency: 'BRL' } : {}),
        seller: { '@type': 'Organization', name: o.loja },
      }
    })
  return {
    '@type': 'Product',
    '@id': `${pagina}#product`,
    name: d.nome,
    ...(temReview ? { url: pagina } : {}),
    ...(d.marca ? { brand: { '@type': 'Brand', name: d.marca } } : {}),
    ...(d.imagem ? { image: abs(dominio, d.imagem) } : {}),
    ...(d.resumo ? { description: d.resumo } : {}),
    review: {
      '@type': 'Review',
      name: `Análise: ${d.nome}`,
      reviewRating: { '@type': 'Rating', ratingValue: d.nota, bestRating: 10, worstRating: 0 },
      author: autorJsonLd(autor, dominio),
      publisher: { '@id': `${dominio}/#organization` },
      ...(d.publicadoEm ? { datePublished: d.publicadoEm } : {}),
      ...(d.pros?.length ? { positiveNotes: { '@type': 'ItemList', itemListElement: d.pros.map((t: string, i: number) => ({ '@type': 'ListItem', position: i + 1, name: t })) } } : {}),
      ...(d.contras?.length ? { negativeNotes: { '@type': 'ItemList', itemListElement: d.contras.map((t: string, i: number) => ({ '@type': 'ListItem', position: i + 1, name: t })) } } : {}),
    },
    ...(ofertas.length ? { offers: ofertas.length === 1 ? ofertas[0] : ofertas } : {}),
  }
}

/* Ícones simples (traço), usados no tema-08. */
export const ICONES: Record<string, string> = {
  lista:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2"/></svg>',
  estrela: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
  balanca: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/></svg>',
  relogio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  check:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4.5 4.5L19 7"/></svg>',
  x:       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  seta:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  externo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg>',
  comparar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4 3 8l4 4M3 8h13M17 20l4-4-4-4M21 16H8"/></svg>',
  busca:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  trofeu:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a3 3 0 0 0 4 3M16 6h4v1a3 3 0 0 1-4 3M12 13v4M8 21h8M9 17h6"/></svg>',
  escudo:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5" stroke-linecap="round"/></svg>',
}

/* Ícones de redes sociais (mesmo desenho do Footer compartilhado). */
export const REDES_ICONES: Record<string, string> = {
  Facebook:  '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z"/></svg>',
  Instagram: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>',
  YouTube:   '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23.495 6.205a3.007 3.007 0 0 0-2.088-2.088c-1.87-.501-9.396-.501-9.396-.501s-7.507-.01-9.396.501A3.007 3.007 0 0 0 .527 6.205a31.247 31.247 0 0 0-.522 5.805 31.247 31.247 0 0 0 .522 5.783 3.007 3.007 0 0 0 2.088 2.088c1.868.502 9.396.502 9.396.502s7.506 0 9.396-.502a3.007 3.007 0 0 0 2.088-2.088 31.247 31.247 0 0 0 .5-5.783 31.247 31.247 0 0 0-.5-5.805zM9.609 15.601V8.408l6.264 3.602z"/></svg>',
  TikTok:    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.79 1.54V6.79a4.85 4.85 0 01-1.02-.1z"/></svg>',
  X:         '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.74l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
  LinkedIn:  '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
}

/** Chave do autor (redes do perfil) -> nome do ícone. */
export const REDE_NOME: Record<string, string> = {
  linkedin: 'LinkedIn', instagram: 'Instagram', facebook: 'Facebook', x: 'X', youtube: 'YouTube', tiktok: 'TikTok',
}
