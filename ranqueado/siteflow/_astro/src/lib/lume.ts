/**
 * lib/lume.ts — regras do Blog Discover (tema-09, Lume).
 *
 * Como lib/fdf.ts, não importa config nem chama getCollection: recebe tudo
 * pronto e o prefixo de rota (site.rotaBase: '/tema-09' no motor, '/' no
 * site do cliente depois do promover_tema.py).
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { rota, fmtData } from './fdf.ts'
import { resolverAutor } from './autores.ts'

export interface CartaoPost {
  slug: string; href: string; titulo: string; resumo?: string; imagem?: string; imagemAlt?: string
  editoria?: string; editoriaHref?: string; data: string; autor?: string
}

/** Posts publicados, do mais novo para o mais antigo (data de publicação). */
export function ordenarPosts<T extends { data: { publicadoEm: string } }>(posts: T[]): T[] {
  return [...posts].sort((a, b) => b.data.publicadoEm.localeCompare(a.data.publicadoEm))
}

/** Dados do cartão do feed a partir do post. */
export function cartao(p: any, categorias: any[], autores: any[], prefixo: string): CartaoPost {
  const cat = categorias.find((c) => c.id === p.data.categoria)
  return {
    slug: p.id,
    href: rota(prefixo, p.id),
    titulo: p.data.titulo,
    resumo: p.data.resumo || p.data.subtitulo,
    imagem: p.data.imagemCapa,
    imagemAlt: p.data.imagemCapaAlt,
    editoria: cat?.data.nome,
    editoriaHref: cat ? rota(prefixo, cat.id) : undefined,
    data: fmtData(p.data.publicadoEm),
    autor: resolverAutor(p.data, autores)?.nome,
  }
}

/** Fatia uma lista em páginas de `porPagina` itens. Página 1 = posição 0. */
export function paginar<T>(itens: T[], porPagina: number): T[][] {
  const paginas: T[][] = []
  for (let i = 0; i < itens.length; i += porPagina) paginas.push(itens.slice(i, i + porPagina))
  return paginas.length ? paginas : [[]]
}

/** Endereço da página N do feed geral: 1 = /blog, N = /pagina/N. */
export function hrefPagina(prefixo: string, n: number): string {
  return n <= 1 ? rota(prefixo, 'blog') + '/' : rota(prefixo, 'pagina', String(n)) + '/'
}

/** Tempo de leitura em minutos (200 palavras por minuto, mínimo 1). */
export function tempoLeitura(texto: string | undefined): number {
  const palavras = (texto ?? '').replace(/[#>*_`\-\[\]()!]/g, ' ').split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(palavras / 200))
}
