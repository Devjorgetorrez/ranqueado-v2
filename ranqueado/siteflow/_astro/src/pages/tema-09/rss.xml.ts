/**
 * Feed RSS do Tema 09 (/rss.xml). O Chrome usa o RSS para o botão "Seguir"
 * do Google Discover, e agregadores de notícia também leem daqui.
 * Endpoint .ts: o promover_tema.py sobe o nível dos imports e troca o
 * nome da coleção, igual faz com as páginas .astro.
 */
import { getCollection } from 'astro:content'
import { site } from '../../config/tema-09.ts'
import { ehPublicado } from '../../lib/publicacao.ts'
import { ordenarPosts } from '../../lib/lume.ts'
import { abs } from '../../lib/fdf.ts'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export async function GET() {
  const posts = ordenarPosts(await getCollection('postsT9', ehPublicado)).filter((p) => !p.data.noindex).slice(0, 30)
  const categorias = await getCollection('categoriasT9')
  const itens = posts.map((p) => {
    const url = `${site.dominio}/${p.id}/`
    const cat = categorias.find((c) => c.id === p.data.categoria)?.data.nome
    const img = abs(site.dominio, p.data.imagemCapa)
    return `    <item>
      <title>${esc(p.data.titulo)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(p.data.publicadoEm + 'T12:00:00-03:00').toUTCString()}</pubDate>
      <description>${esc(p.data.resumo || p.data.metaDescription || '')}</description>
${cat ? `      <category>${esc(cat)}</category>\n` : ''}${img ? `      <media:content url="${esc(img)}" medium="image" width="1200" height="800" />\n` : ''}    </item>`
  }).join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${esc(site.nome)}</title>
    <link>${site.dominio}/</link>
    <description>${esc(site.descricao)}</description>
    <language>pt-BR</language>
    <atom:link href="${site.dominio}/rss.xml" rel="self" type="application/rss+xml" />
${itens}
  </channel>
</rss>
`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
