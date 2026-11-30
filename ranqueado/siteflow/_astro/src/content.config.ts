import { defineCollection, z } from 'astro:content'
import { glob } from 'astro/loaders'

const servicos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/servicos' }),
  schema: z.object({
    titulo:          z.string().min(3).max(70),
    metaDescription: z.string().min(80).max(165),
    icone:           z.string().optional(),
    imagem:          z.string().optional(),
    imagemAlt:       z.string().optional(),
    ordem:           z.number().default(99),
    destaque:        z.boolean().default(false),
    categoria:       z.string().optional(),
    noindex:         z.boolean().default(false).optional(),
  }),
})

const equipe = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/equipe' }),
  schema: z.object({
    nome:            z.string().min(3).max(70),
    cargo:           z.string(),
    crm:             z.string().optional(),
    especialidade:   z.string().optional(),
    foto:            z.string().optional(),
    ordem:           z.number().default(99),
  }),
})

const depoimentos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/depoimentos' }),
  schema: z.object({
    nome:    z.string(),
    cidade:  z.string(),
    servico: z.string(),
    nota:    z.number().min(1).max(5).default(5),
    ordem:   z.number().default(99),
  }),
})

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    titulo:          z.string().min(3).max(70),
    metaDescription: z.string().max(165).default(''),
    // Texto ou data do YAML: `publicadoEm: 2026-09-25` sem aspas o parser lê
    // como Date, e antes isso derrubava o build do site inteiro. Normaliza
    // sempre para o texto AAAA-MM-DD que o resto do tema espera.
    publicadoEm:     z.union([z.string(), z.date()])
                      .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v)),
    status:          z.string().optional(),   // publicado | pronto | rascunho | revisao | agendado | lixeira — ver lib/publicacao.ts
    categoria:       z.string().optional(),
    imagemCapa:      z.string().optional(),
    imagemCapaAlt:   z.string().optional(),
    /* Campos de SEO/editor do painel — todos opcionais; ver lib/post-seo.ts */
    seoTitle:        z.string().max(70).optional(),
    resumo:          z.string().max(300).optional(),
    canonical:       z.string().optional(),      // URL absoluta; valor inválido é ignorado em lib/post-seo.ts
    noindex:         z.boolean().default(false),
    faq:             z.array(z.object({ pergunta: z.string(), resposta: z.string() })).default([]),
    kwSecundarias:   z.array(z.string()).default([]),   // uso interno, nunca renderizado
    geradoPorIA:     z.boolean().optional(),
    /* Vínculo editorial (painel > editor do post) — ver lib/relacionados.ts */
    relacionados:    z.array(z.string()).optional(),   // slugs de posts (usa até 3); vazio/ausente = automático por categoria
    pilar:           z.string().optional(),                   // slug do serviço/página pilar que o artigo apoia
    atualizadoEm:    z.union([z.string(), z.date()]).optional()
                      .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v)),   // dateModified do JSON-LD; ausente = publicadoEm
    kwPrimaria:      z.string().optional(),      // uso interno (palavra-chave principal), nunca renderizado
    autor:           z.string().optional(),
    autorFoto:       z.string().optional(),
    destaque:        z.boolean().default(false),
  }).superRefine((d, ctx) => {
    // O mínimo de 80 caracteres da metaDescription só vale para o que vai
    // ao ar. Rascunho criado pelo painel nasce sem ela e não pode quebrar o
    // build do site. Mesma lista de status de lib/publicacao.ts, repetida
    // aqui porque o promover_tema.py recria este arquivo sem imports extras.
    const foraDoAr = ['rascunho', 'revisao', 'revisão', 'agendado', 'lixeira']
      .includes(String(d.status ?? '').trim().toLowerCase())
    // metaDescription vazia é aceita quando o resumo (mín. 80) a substitui — ver lib/post-seo.ts.
    const semMeta = d.metaDescription.trim().length < 80
    const resumoServe = d.metaDescription.trim() === '' && (d.resumo ?? '').trim().length >= 80
    if (!foraDoAr && semMeta && !resumoServe) {
      ctx.addIssue({
        code: 'custom',
        path: ['metaDescription'],
        message: 'metaDescription precisa ter de 80 a 165 caracteres para publicar',
      })
    }
  }),
})

/* ─────────────────────────────────────────────────────────────────────────
   Tema 03 — Vértice Institucional (serviço profissional)
   Coleções próprias, base separada. Não afetam as coleções do Tema 01.
   ───────────────────────────────────────────────────────────────────────── */

const servicosT3 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-03/servicos' }),
  schema: z.object({
    titulo:          z.string().min(3).max(70),
    metaDescription: z.string().min(80).max(165),
    resumo:          z.string(),
    icone:           z.string().optional(),
    imagem:          z.string().optional(),
    imagemAlt:       z.string().optional(),
    ordem:           z.number().default(99),
    categoria:       z.string().optional(),
    paraQuem:        z.string().optional(),
    entregas:        z.array(z.string()).default([]),
    noindex:         z.boolean().default(false).optional(),
  }),
})

const equipeT3 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-03/equipe' }),
  schema: z.object({
    nome:            z.string().min(3).max(70),
    cargo:           z.string(),
    registro:        z.string().optional(),
    especialidade:   z.string().optional(),
    foto:            z.string().optional(),
    ordem:           z.number().default(99),
  }),
})

const depoimentosT3 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-03/depoimentos' }),
  schema: z.object({
    nome:    z.string(),
    cidade:  z.string(),
    servico: z.string(),
    ordem:   z.number().default(99),
  }),
})

const postsT3 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-03/posts' }),
  schema: z.object({
    titulo:          z.string().min(3).max(70),
    metaDescription: z.string().max(165).default(''),
    // Texto ou data do YAML: `publicadoEm: 2026-09-25` sem aspas o parser lê
    // como Date, e antes isso derrubava o build do site inteiro. Normaliza
    // sempre para o texto AAAA-MM-DD que o resto do tema espera.
    publicadoEm:     z.union([z.string(), z.date()])
                      .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v)),
    status:          z.string().optional(),   // publicado | pronto | rascunho | revisao | agendado | lixeira — ver lib/publicacao.ts
    categoria:       z.string().optional(),
    imagemCapa:      z.string().optional(),
    imagemCapaAlt:   z.string().optional(),
    /* Campos de SEO/editor do painel — todos opcionais; ver lib/post-seo.ts */
    seoTitle:        z.string().max(70).optional(),
    resumo:          z.string().max(300).optional(),
    canonical:       z.string().optional(),      // URL absoluta; valor inválido é ignorado em lib/post-seo.ts
    noindex:         z.boolean().default(false),
    faq:             z.array(z.object({ pergunta: z.string(), resposta: z.string() })).default([]),
    kwSecundarias:   z.array(z.string()).default([]),   // uso interno, nunca renderizado
    geradoPorIA:     z.boolean().optional(),
    /* Vínculo editorial (painel > editor do post) — ver lib/relacionados.ts */
    relacionados:    z.array(z.string()).optional(),   // slugs de posts (usa até 3); vazio/ausente = automático por categoria
    pilar:           z.string().optional(),                   // slug do serviço/página pilar que o artigo apoia
    atualizadoEm:    z.union([z.string(), z.date()]).optional()
                      .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v)),   // dateModified do JSON-LD; ausente = publicadoEm
    kwPrimaria:      z.string().optional(),      // uso interno (palavra-chave principal), nunca renderizado
    /* Assinatura completa — item C da composição */
    autor:           z.string().optional(),
    autorFoto:       z.string().optional(),
    autorCargo:      z.string().optional(),
    autorBio:        z.string().optional(),
    autorLinkedin:   z.string().optional(),
    autorEmail:      z.string().optional(),
  }).superRefine((d, ctx) => {
    // O mínimo de 80 caracteres da metaDescription só vale para o que vai
    // ao ar. Rascunho criado pelo painel nasce sem ela e não pode quebrar o
    // build do site. Mesma lista de status de lib/publicacao.ts, repetida
    // aqui porque o promover_tema.py recria este arquivo sem imports extras.
    const foraDoAr = ['rascunho', 'revisao', 'revisão', 'agendado', 'lixeira']
      .includes(String(d.status ?? '').trim().toLowerCase())
    // metaDescription vazia é aceita quando o resumo (mín. 80) a substitui — ver lib/post-seo.ts.
    const semMeta = d.metaDescription.trim().length < 80
    const resumoServe = d.metaDescription.trim() === '' && (d.resumo ?? '').trim().length >= 80
    if (!foraDoAr && semMeta && !resumoServe) {
      ctx.addIssue({
        code: 'custom',
        path: ['metaDescription'],
        message: 'metaDescription precisa ter de 80 a 165 caracteres para publicar',
      })
    }
  }),
})

/* ─────────────────────────────────────────────────────────────────────────
   Tema 04 — Exemplo Serviço Local
   Serviço ganha campos do nicho: preço a partir de, prazo e o que remove.
   ───────────────────────────────────────────────────────────────────────── */

const servicosT4 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-04/servicos' }),
  schema: z.object({
    titulo:          z.string().min(3).max(70),
    metaDescription: z.string().min(80).max(165),
    resumo:          z.string(),
    icone:           z.string().optional(),
    imagem:          z.string().optional(),
    imagemAlt:       z.string().optional(),
    ordem:           z.number().default(99),
    categoria:       z.string().optional(),
    precoDe:         z.string().optional(),
    prazo:           z.string().optional(),
    duracao:         z.string().optional(),
    remove:          z.array(z.string()).default([]),
    entregas:        z.array(z.string()).default([]),
    noindex:         z.boolean().default(false).optional(),
  }),
})

const equipeT4 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-04/equipe' }),
  schema: z.object({
    nome:          z.string().min(3).max(70),
    cargo:         z.string(),
    registro:      z.string().optional(),
    especialidade: z.string().optional(),
    foto:          z.string().optional(),
    ordem:         z.number().default(99),
  }),
})

const depoimentosT4 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-04/depoimentos' }),
  schema: z.object({
    nome:    z.string(),
    cidade:  z.string(),
    servico: z.string(),
    ordem:   z.number().default(99),
  }),
})

const postsT4 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-04/posts' }),
  schema: z.object({
    titulo:          z.string().min(3).max(70),
    metaDescription: z.string().max(165).default(''),
    // Texto ou data do YAML: `publicadoEm: 2026-09-25` sem aspas o parser lê
    // como Date, e antes isso derrubava o build do site inteiro. Normaliza
    // sempre para o texto AAAA-MM-DD que o resto do tema espera.
    publicadoEm:     z.union([z.string(), z.date()])
                      .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v)),
    status:          z.string().optional(),   // publicado | pronto | rascunho | revisao | agendado | lixeira — ver lib/publicacao.ts
    categoria:       z.string().optional(),
    imagemCapa:      z.string().optional(),
    imagemCapaAlt:   z.string().optional(),
    /* Campos de SEO/editor do painel — todos opcionais; ver lib/post-seo.ts */
    seoTitle:        z.string().max(70).optional(),
    resumo:          z.string().max(300).optional(),
    canonical:       z.string().optional(),      // URL absoluta; valor inválido é ignorado em lib/post-seo.ts
    noindex:         z.boolean().default(false),
    faq:             z.array(z.object({ pergunta: z.string(), resposta: z.string() })).default([]),
    kwSecundarias:   z.array(z.string()).default([]),   // uso interno, nunca renderizado
    geradoPorIA:     z.boolean().optional(),
    /* Vínculo editorial (painel > editor do post) — ver lib/relacionados.ts */
    relacionados:    z.array(z.string()).optional(),   // slugs de posts (usa até 3); vazio/ausente = automático por categoria
    pilar:           z.string().optional(),                   // slug do serviço/página pilar que o artigo apoia
    atualizadoEm:    z.union([z.string(), z.date()]).optional()
                      .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v)),   // dateModified do JSON-LD; ausente = publicadoEm
    kwPrimaria:      z.string().optional(),      // uso interno (palavra-chave principal), nunca renderizado
    autor:           z.string().optional(),
    autorFoto:       z.string().optional(),
    autorCargo:      z.string().optional(),
    autorBio:        z.string().optional(),
    autorInstagram:  z.string().optional(),
    autorEmail:      z.string().optional(),
  }).superRefine((d, ctx) => {
    // O mínimo de 80 caracteres da metaDescription só vale para o que vai
    // ao ar. Rascunho criado pelo painel nasce sem ela e não pode quebrar o
    // build do site. Mesma lista de status de lib/publicacao.ts, repetida
    // aqui porque o promover_tema.py recria este arquivo sem imports extras.
    const foraDoAr = ['rascunho', 'revisao', 'revisão', 'agendado', 'lixeira']
      .includes(String(d.status ?? '').trim().toLowerCase())
    // metaDescription vazia é aceita quando o resumo (mín. 80) a substitui — ver lib/post-seo.ts.
    const semMeta = d.metaDescription.trim().length < 80
    const resumoServe = d.metaDescription.trim() === '' && (d.resumo ?? '').trim().length >= 80
    if (!foraDoAr && semMeta && !resumoServe) {
      ctx.addIssue({
        code: 'custom',
        path: ['metaDescription'],
        message: 'metaDescription precisa ter de 80 a 165 caracteres para publicar',
      })
    }
  }),
})

const categorias = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/categorias' }),
  // Arquivo de categoria do blog — página /<slug> (raiz, junto com serviços
  // e artigos) e selo de categoria no artigo. O post referencia a categoria
  // pelo slug (nome do arquivo) em `categoria:`.
  // Gravado pelo painel (categorias.json -> lib/sync-categorias.ts) ou pelo agente.
  schema: z.object({
    nome:            z.string().min(2),
    descricao:       z.string().default(''),
    seoTitle:        z.string().optional(),
    metaDescription: z.string().default(''),
    imagem:          z.string().optional(),
    ordem:           z.number().default(99),
    gerenciadoPor:   z.string().optional(),
  }),
})

const autores = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/autores' }),
  // Perfil público de autor — página /autor/<slug> e assinatura dos artigos.
  // O post referencia o autor pelo slug (nome do arquivo) em `autor:`.
  // Gravado pelo painel (usuarios.json -> lib/sync-autores.ts) ou pelo agente.
  schema: z.object({
    nome:           z.string().min(2),
    cargo:          z.string().default(''),
    foto:           z.string().optional(),
    fotoAlt:        z.string().optional(),
    bioCurta:       z.string().default(''),
    bioLonga:       z.string().default(''),
    conselho:       z.string().default(''),
    registro:       z.string().default(''),
    especialidades: z.array(z.string()).default([]),
    formacao:       z.array(z.string()).default([]),
    naMidia:        z.array(z.string()).default([]),
    email:          z.string().optional(),
    redes: z.object({
      linkedin:  z.string().optional(),
      instagram: z.string().optional(),
      facebook:  z.string().optional(),
      x:         z.string().optional(),
      youtube:   z.string().optional(),
      tiktok:    z.string().optional(),
      site:      z.string().optional(),
      lattes:    z.string().optional(),
    }).default({}),
    ativo:          z.boolean().default(true),
    gerenciadoPor:  z.string().optional(),
  }),
})

const categoriasT3 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-03/categorias' }),
  // Arquivo de categoria do blog — página /<slug> (raiz) e selo no artigo.
  // O post referencia a categoria pelo slug em `categoria:`.
  // Gravado pelo painel (categorias.json -> lib/sync-categorias.ts) ou pelo agente.
  schema: z.object({
    nome:            z.string().min(2),
    descricao:       z.string().default(''),
    seoTitle:        z.string().optional(),
    metaDescription: z.string().default(''),
    imagem:          z.string().optional(),
    ordem:           z.number().default(99),
    gerenciadoPor:   z.string().optional(),
  }),
})

const autoresT3 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-03/autores' }),
  // Perfil público de autor — página /autor/<slug> e assinatura dos artigos.
  // O post referencia o autor pelo slug (nome do arquivo) em `autor:`.
  // Gravado pelo painel (usuarios.json -> lib/sync-autores.ts) ou pelo agente.
  schema: z.object({
    nome:           z.string().min(2),
    cargo:          z.string().default(''),
    foto:           z.string().optional(),
    fotoAlt:        z.string().optional(),
    bioCurta:       z.string().default(''),
    bioLonga:       z.string().default(''),
    conselho:       z.string().default(''),
    registro:       z.string().default(''),
    especialidades: z.array(z.string()).default([]),
    formacao:       z.array(z.string()).default([]),
    naMidia:        z.array(z.string()).default([]),
    email:          z.string().optional(),
    redes: z.object({
      linkedin:  z.string().optional(),
      instagram: z.string().optional(),
      facebook:  z.string().optional(),
      x:         z.string().optional(),
      youtube:   z.string().optional(),
      tiktok:    z.string().optional(),
      site:      z.string().optional(),
      lattes:    z.string().optional(),
    }).default({}),
    ativo:          z.boolean().default(true),
    gerenciadoPor:  z.string().optional(),
  }),
})

const categoriasT4 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-04/categorias' }),
  // Arquivo de categoria do blog — página /<slug> (raiz) e selo no artigo.
  // O post referencia a categoria pelo slug em `categoria:`.
  // Gravado pelo painel (categorias.json -> lib/sync-categorias.ts) ou pelo agente.
  schema: z.object({
    nome:            z.string().min(2),
    descricao:       z.string().default(''),
    seoTitle:        z.string().optional(),
    metaDescription: z.string().default(''),
    imagem:          z.string().optional(),
    ordem:           z.number().default(99),
    gerenciadoPor:   z.string().optional(),
  }),
})

const autoresT4 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-04/autores' }),
  // Perfil público de autor — página /autor/<slug> e assinatura dos artigos.
  // O post referencia o autor pelo slug (nome do arquivo) em `autor:`.
  // Gravado pelo painel (usuarios.json -> lib/sync-autores.ts) ou pelo agente.
  schema: z.object({
    nome:           z.string().min(2),
    cargo:          z.string().default(''),
    foto:           z.string().optional(),
    fotoAlt:        z.string().optional(),
    bioCurta:       z.string().default(''),
    bioLonga:       z.string().default(''),
    conselho:       z.string().default(''),
    registro:       z.string().default(''),
    especialidades: z.array(z.string()).default([]),
    formacao:       z.array(z.string()).default([]),
    naMidia:        z.array(z.string()).default([]),
    email:          z.string().optional(),
    redes: z.object({
      linkedin:  z.string().optional(),
      instagram: z.string().optional(),
      facebook:  z.string().optional(),
      x:         z.string().optional(),
      youtube:   z.string().optional(),
      tiktok:    z.string().optional(),
      site:      z.string().optional(),
      lattes:    z.string().optional(),
    }).default({}),
    ativo:          z.boolean().default(true),
    gerenciadoPor:  z.string().optional(),
  }),
})

/* ─────────────────────────────────────────────────────────────────────────
   Tema 05 — Amparo (advocacia / profissão regulamentada)
   O serviço carrega os dois blocos que estruturam a página de benefício:
   quemPode (perfis que se enquadram) e situacoes (hipóteses que geram direito).
   ───────────────────────────────────────────────────────────────────────── */

const servicosT5 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-05/servicos' }),
  schema: z.object({
    titulo:          z.string().min(3).max(70),
    metaDescription: z.string().min(80).max(165),
    resumo:          z.string(),
    icone:           z.string().optional(),
    imagem:          z.string().optional(),
    imagemAlt:       z.string().optional(),
    ordem:           z.number().default(99),
    noindex:         z.boolean().default(false).optional(),
    categoria:       z.string().optional(),
    destaques:       z.array(z.string()).default([]),
    quemPode: z.array(z.object({
      titulo:    z.string(),
      descricao: z.string(),
      imagem:    z.string().optional(),
      imagemAlt: z.string().optional(),
    })).default([]),
    situacoes: z.array(z.object({
      icone:     z.string(),
      titulo:    z.string(),
      descricao: z.string(),
    })).default([]),
  }),
})

const equipeT5 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-05/equipe' }),
  schema: z.object({
    nome:          z.string().min(3).max(70),
    cargo:         z.string(),
    registro:      z.string().optional(),
    especialidade: z.string().optional(),
    foto:          z.string().optional(),
    ordem:         z.number().default(99),
  }),
})

const depoimentosT5 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-05/depoimentos' }),
  schema: z.object({
    nome:    z.string(),
    cidade:  z.string(),
    servico: z.string(),
    ordem:   z.number().default(99),
  }),
})

const postsT5 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-05/posts' }),
  schema: z.object({
    titulo:          z.string().min(3).max(70),
    metaDescription: z.string().max(165).default(''),
    // Texto ou data do YAML: `publicadoEm: 2026-09-25` sem aspas o parser lê
    // como Date, e antes isso derrubava o build do site inteiro. Normaliza
    // sempre para o texto AAAA-MM-DD que o resto do tema espera.
    publicadoEm:     z.union([z.string(), z.date()])
                      .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v)),
    status:          z.string().optional(),   // publicado | pronto | rascunho | revisao | agendado | lixeira — ver lib/publicacao.ts
    categoria:       z.string().optional(),
    imagemCapa:      z.string().optional(),
    imagemCapaAlt:   z.string().optional(),
    /* Campos de SEO/editor do painel — todos opcionais; ver lib/post-seo.ts */
    seoTitle:        z.string().max(70).optional(),
    resumo:          z.string().max(300).optional(),
    canonical:       z.string().optional(),      // URL absoluta; valor inválido é ignorado em lib/post-seo.ts
    noindex:         z.boolean().default(false),
    faq:             z.array(z.object({ pergunta: z.string(), resposta: z.string() })).default([]),
    kwSecundarias:   z.array(z.string()).default([]),   // uso interno, nunca renderizado
    geradoPorIA:     z.boolean().optional(),
    /* Vínculo editorial (painel > editor do post) — ver lib/relacionados.ts */
    relacionados:    z.array(z.string()).optional(),   // slugs de posts (usa até 3); vazio/ausente = automático por categoria
    pilar:           z.string().optional(),                   // slug do serviço/página pilar que o artigo apoia
    atualizadoEm:    z.union([z.string(), z.date()]).optional()
                      .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v)),   // dateModified do JSON-LD; ausente = publicadoEm
    kwPrimaria:      z.string().optional(),      // uso interno (palavra-chave principal), nunca renderizado
    /* Assinatura completa — item C da composição */
    autor:           z.string().optional(),
    autorFoto:       z.string().optional(),
    autorCargo:      z.string().optional(),
    autorBio:        z.string().optional(),
    autorLinkedin:   z.string().optional(),
    autorEmail:      z.string().optional(),
  }).superRefine((d, ctx) => {
    // O mínimo de 80 caracteres da metaDescription só vale para o que vai
    // ao ar. Rascunho criado pelo painel nasce sem ela e não pode quebrar o
    // build do site. Mesma lista de status de lib/publicacao.ts, repetida
    // aqui porque o promover_tema.py recria este arquivo sem imports extras.
    const foraDoAr = ['rascunho', 'revisao', 'revisão', 'agendado', 'lixeira']
      .includes(String(d.status ?? '').trim().toLowerCase())
    // metaDescription vazia é aceita quando o resumo (mín. 80) a substitui — ver lib/post-seo.ts.
    const semMeta = d.metaDescription.trim().length < 80
    const resumoServe = d.metaDescription.trim() === '' && (d.resumo ?? '').trim().length >= 80
    if (!foraDoAr && semMeta && !resumoServe) {
      ctx.addIssue({
        code: 'custom',
        path: ['metaDescription'],
        message: 'metaDescription precisa ter de 80 a 165 caracteres para publicar',
      })
    }
  }),
})

const categoriasT5 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-05/categorias' }),
  // Arquivo de categoria do blog — página /<slug> (raiz) e selo no artigo.
  // O post referencia a categoria pelo slug em `categoria:`.
  // Gravado pelo painel (categorias.json -> lib/sync-categorias.ts) ou pelo agente.
  schema: z.object({
    nome:            z.string().min(2),
    descricao:       z.string().default(''),
    seoTitle:        z.string().optional(),
    metaDescription: z.string().default(''),
    imagem:          z.string().optional(),
    ordem:           z.number().default(99),
    gerenciadoPor:   z.string().optional(),
  }),
})

const autoresT5 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-05/autores' }),
  // Perfil público de autor — página /autor/<slug> e assinatura dos artigos.
  // O post referencia o autor pelo slug (nome do arquivo) em `autor:`.
  // Gravado pelo painel (usuarios.json -> lib/sync-autores.ts) ou pelo agente.
  schema: z.object({
    nome:           z.string().min(2),
    cargo:          z.string().default(''),
    foto:           z.string().optional(),
    fotoAlt:        z.string().optional(),
    bioCurta:       z.string().default(''),
    bioLonga:       z.string().default(''),
    conselho:       z.string().default(''),
    registro:       z.string().default(''),
    especialidades: z.array(z.string()).default([]),
    formacao:       z.array(z.string()).default([]),
    naMidia:        z.array(z.string()).default([]),
    email:          z.string().optional(),
    redes: z.object({
      linkedin:  z.string().optional(),
      instagram: z.string().optional(),
      facebook:  z.string().optional(),
      x:         z.string().optional(),
      youtube:   z.string().optional(),
      tiktok:    z.string().optional(),
      site:      z.string().optional(),
      lattes:    z.string().optional(),
    }).default({}),
    ativo:          z.boolean().default(true),
    gerenciadoPor:  z.string().optional(),
  }),
})

/* ─────────────────────────────────────────────────────────────────────────
   Tema 06 — Hidroponto (serviço técnico de emergência)
   O serviço carrega os sinais que indicam o problema e a tecnologia usada.
   ───────────────────────────────────────────────────────────────────────── */

const servicosT6 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-06/servicos' }),
  schema: z.object({
    titulo:          z.string().min(3).max(70),
    metaDescription: z.string().min(80).max(165),
    resumo:          z.string(),
    icone:           z.string().optional(),
    imagem:          z.string().optional(),
    imagemAlt:       z.string().optional(),
    ordem:           z.number().default(99),
    noindex:         z.boolean().default(false).optional(),
    categoria:       z.string().optional(),
    prazo:           z.string().optional(),
    destaques:       z.array(z.string()).default([]),
    sinais: z.array(z.object({
      icone:     z.string(),
      titulo:    z.string(),
      descricao: z.string(),
    })).default([]),
    tecnologias:     z.array(z.string()).default([]),
    entregas:        z.array(z.string()).default([]),
  }),
})

const equipeT6 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-06/equipe' }),
  schema: z.object({
    nome:          z.string().min(3).max(70),
    cargo:         z.string(),
    registro:      z.string().optional(),
    especialidade: z.string().optional(),
    foto:          z.string().optional(),
    ordem:         z.number().default(99),
  }),
})

const depoimentosT6 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-06/depoimentos' }),
  schema: z.object({
    nome:    z.string(),
    cidade:  z.string(),
    servico: z.string(),
    ordem:   z.number().default(99),
  }),
})

const postsT6 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-06/posts' }),
  schema: z.object({
    titulo:          z.string().min(3).max(70),
    metaDescription: z.string().max(165).default(''),
    // Texto ou data do YAML: `publicadoEm: 2026-09-25` sem aspas o parser lê
    // como Date, e antes isso derrubava o build do site inteiro. Normaliza
    // sempre para o texto AAAA-MM-DD que o resto do tema espera.
    publicadoEm:     z.union([z.string(), z.date()])
                      .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v)),
    status:          z.string().optional(),   // publicado | pronto | rascunho | revisao | agendado | lixeira — ver lib/publicacao.ts
    categoria:       z.string().optional(),
    imagemCapa:      z.string().optional(),
    imagemCapaAlt:   z.string().optional(),
    /* Campos de SEO/editor do painel — todos opcionais; ver lib/post-seo.ts */
    seoTitle:        z.string().max(70).optional(),
    resumo:          z.string().max(300).optional(),
    canonical:       z.string().optional(),      // URL absoluta; valor inválido é ignorado em lib/post-seo.ts
    noindex:         z.boolean().default(false),
    faq:             z.array(z.object({ pergunta: z.string(), resposta: z.string() })).default([]),
    kwSecundarias:   z.array(z.string()).default([]),   // uso interno, nunca renderizado
    geradoPorIA:     z.boolean().optional(),
    /* Vínculo editorial (painel > editor do post) — ver lib/relacionados.ts */
    relacionados:    z.array(z.string()).optional(),   // slugs de posts (usa até 3); vazio/ausente = automático por categoria
    pilar:           z.string().optional(),                   // slug do serviço/página pilar que o artigo apoia
    atualizadoEm:    z.union([z.string(), z.date()]).optional()
                      .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v)),   // dateModified do JSON-LD; ausente = publicadoEm
    kwPrimaria:      z.string().optional(),      // uso interno (palavra-chave principal), nunca renderizado
    /* Assinatura completa — item C da composição */
    autor:           z.string().optional(),
    autorFoto:       z.string().optional(),
    autorCargo:      z.string().optional(),
    autorBio:        z.string().optional(),
    autorLinkedin:   z.string().optional(),
    autorInstagram:  z.string().optional(),
    autorEmail:      z.string().optional(),
  }).superRefine((d, ctx) => {
    // O mínimo de 80 caracteres da metaDescription só vale para o que vai
    // ao ar. Rascunho criado pelo painel nasce sem ela e não pode quebrar o
    // build do site. Mesma lista de status de lib/publicacao.ts, repetida
    // aqui porque o promover_tema.py recria este arquivo sem imports extras.
    const foraDoAr = ['rascunho', 'revisao', 'revisão', 'agendado', 'lixeira']
      .includes(String(d.status ?? '').trim().toLowerCase())
    // metaDescription vazia é aceita quando o resumo (mín. 80) a substitui — ver lib/post-seo.ts.
    const semMeta = d.metaDescription.trim().length < 80
    const resumoServe = d.metaDescription.trim() === '' && (d.resumo ?? '').trim().length >= 80
    if (!foraDoAr && semMeta && !resumoServe) {
      ctx.addIssue({
        code: 'custom',
        path: ['metaDescription'],
        message: 'metaDescription precisa ter de 80 a 165 caracteres para publicar',
      })
    }
  }),
})

const categoriasT6 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-06/categorias' }),
  // Arquivo de categoria do blog — página /<slug> (raiz) e selo no artigo.
  // O post referencia a categoria pelo slug em `categoria:`.
  // Gravado pelo painel (categorias.json -> lib/sync-categorias.ts) ou pelo agente.
  schema: z.object({
    nome:            z.string().min(2),
    descricao:       z.string().default(''),
    seoTitle:        z.string().optional(),
    metaDescription: z.string().default(''),
    imagem:          z.string().optional(),
    ordem:           z.number().default(99),
    gerenciadoPor:   z.string().optional(),
  }),
})

const autoresT6 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-06/autores' }),
  // Perfil público de autor — página /autor/<slug> e assinatura dos artigos.
  // O post referencia o autor pelo slug (nome do arquivo) em `autor:`.
  // Gravado pelo painel (usuarios.json -> lib/sync-autores.ts) ou pelo agente.
  schema: z.object({
    nome:           z.string().min(2),
    cargo:          z.string().default(''),
    foto:           z.string().optional(),
    fotoAlt:        z.string().optional(),
    bioCurta:       z.string().default(''),
    bioLonga:       z.string().default(''),
    conselho:       z.string().default(''),
    registro:       z.string().default(''),
    especialidades: z.array(z.string()).default([]),
    formacao:       z.array(z.string()).default([]),
    naMidia:        z.array(z.string()).default([]),
    email:          z.string().optional(),
    redes: z.object({
      linkedin:  z.string().optional(),
      instagram: z.string().optional(),
      facebook:  z.string().optional(),
      x:         z.string().optional(),
      youtube:   z.string().optional(),
      tiktok:    z.string().optional(),
      site:      z.string().optional(),
      lattes:    z.string().optional(),
    }).default({}),
    ativo:          z.boolean().default(true),
    gerenciadoPor:  z.string().optional(),
  }),
})

/* ─────────────────────────────────────────────────────────────────────────
   Tema 07 — Vereda Corretora (intermediação)
   O "serviço" aqui é o tipo de plano (rota /planos; a coleção continua
   `servicos`). Carrega o que a corretagem precisa informar antes da cotação:
   perfil elegível, mínimo de vidas e coberturas.
   ───────────────────────────────────────────────────────────────────────── */

const servicosT7 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-07/servicos' }),
  schema: z.object({
    titulo:          z.string().min(3).max(70),
    metaDescription: z.string().min(80).max(165),
    resumo:          z.string(),
    icone:           z.string().optional(),
    imagem:          z.string().optional(),
    imagemAlt:       z.string().optional(),
    ordem:           z.number().default(99),
    noindex:         z.boolean().default(false).optional(),
    categoria:       z.string().optional(),
    paraQuem:        z.string().optional(),
    vidasMin:        z.string().optional(),
    destaques:       z.array(z.string()).default([]),
    coberturas: z.array(z.object({
      icone:     z.string(),
      titulo:    z.string(),
      descricao: z.string(),
    })).default([]),
    inclui:          z.array(z.string()).default([]),
  }),
})

const equipeT7 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-07/equipe' }),
  schema: z.object({
    nome:          z.string().min(3).max(70),
    cargo:         z.string(),
    registro:      z.string().optional(),
    especialidade: z.string().optional(),
    foto:          z.string().optional(),
    ordem:         z.number().default(99),
  }),
})

const depoimentosT7 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-07/depoimentos' }),
  schema: z.object({
    nome:    z.string(),
    cidade:  z.string(),
    servico: z.string(),
    ordem:   z.number().default(99),
  }),
})

const postsT7 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-07/posts' }),
  schema: z.object({
    titulo:          z.string().min(3).max(70),
    metaDescription: z.string().max(165).default(''),
    // Texto ou data do YAML: `publicadoEm: 2026-09-25` sem aspas o parser lê
    // como Date, e antes isso derrubava o build do site inteiro. Normaliza
    // sempre para o texto AAAA-MM-DD que o resto do tema espera.
    publicadoEm:     z.union([z.string(), z.date()])
                      .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v)),
    status:          z.string().optional(),   // publicado | pronto | rascunho | revisao | agendado | lixeira — ver lib/publicacao.ts
    categoria:       z.string().optional(),
    imagemCapa:      z.string().optional(),
    imagemCapaAlt:   z.string().optional(),
    /* Campos de SEO/editor do painel — todos opcionais; ver lib/post-seo.ts */
    seoTitle:        z.string().max(70).optional(),
    resumo:          z.string().max(300).optional(),
    canonical:       z.string().optional(),      // URL absoluta; valor inválido é ignorado em lib/post-seo.ts
    noindex:         z.boolean().default(false),
    faq:             z.array(z.object({ pergunta: z.string(), resposta: z.string() })).default([]),
    kwSecundarias:   z.array(z.string()).default([]),   // uso interno, nunca renderizado
    geradoPorIA:     z.boolean().optional(),
    /* Vínculo editorial (painel > editor do post) — ver lib/relacionados.ts */
    relacionados:    z.array(z.string()).optional(),   // slugs de posts (usa até 3); vazio/ausente = automático por categoria
    pilar:           z.string().optional(),                   // slug do serviço/página pilar que o artigo apoia
    atualizadoEm:    z.union([z.string(), z.date()]).optional()
                      .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v)),   // dateModified do JSON-LD; ausente = publicadoEm
    kwPrimaria:      z.string().optional(),      // uso interno (palavra-chave principal), nunca renderizado
    /* Assinatura completa — item C da composição */
    autor:           z.string().optional(),
    autorFoto:       z.string().optional(),
    autorCargo:      z.string().optional(),
    autorBio:        z.string().optional(),
    autorLinkedin:   z.string().optional(),
    autorEmail:      z.string().optional(),
  }).superRefine((d, ctx) => {
    // O mínimo de 80 caracteres da metaDescription só vale para o que vai
    // ao ar. Rascunho criado pelo painel nasce sem ela e não pode quebrar o
    // build do site. Mesma lista de status de lib/publicacao.ts, repetida
    // aqui porque o promover_tema.py recria este arquivo sem imports extras.
    const foraDoAr = ['rascunho', 'revisao', 'revisão', 'agendado', 'lixeira']
      .includes(String(d.status ?? '').trim().toLowerCase())
    // metaDescription vazia é aceita quando o resumo (mín. 80) a substitui — ver lib/post-seo.ts.
    const semMeta = d.metaDescription.trim().length < 80
    const resumoServe = d.metaDescription.trim() === '' && (d.resumo ?? '').trim().length >= 80
    if (!foraDoAr && semMeta && !resumoServe) {
      ctx.addIssue({
        code: 'custom',
        path: ['metaDescription'],
        message: 'metaDescription precisa ter de 80 a 165 caracteres para publicar',
      })
    }
  }),
})

const categoriasT7 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-07/categorias' }),
  // Arquivo de categoria do blog — página /<slug> (raiz) e selo no artigo.
  // O post referencia a categoria pelo slug em `categoria:`.
  // Gravado pelo painel (categorias.json -> lib/sync-categorias.ts) ou pelo agente.
  schema: z.object({
    nome:            z.string().min(2),
    descricao:       z.string().default(''),
    seoTitle:        z.string().optional(),
    metaDescription: z.string().default(''),
    imagem:          z.string().optional(),
    ordem:           z.number().default(99),
    gerenciadoPor:   z.string().optional(),
  }),
})

const autoresT7 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-07/autores' }),
  // Perfil público de autor — página /autor/<slug> e assinatura dos artigos.
  // O post referencia o autor pelo slug (nome do arquivo) em `autor:`.
  // Gravado pelo painel (usuarios.json -> lib/sync-autores.ts) ou pelo agente.
  schema: z.object({
    nome:           z.string().min(2),
    cargo:          z.string().default(''),
    foto:           z.string().optional(),
    fotoAlt:        z.string().optional(),
    bioCurta:       z.string().default(''),
    bioLonga:       z.string().default(''),
    conselho:       z.string().default(''),
    registro:       z.string().default(''),
    especialidades: z.array(z.string()).default([]),
    formacao:       z.array(z.string()).default([]),
    naMidia:        z.array(z.string()).default([]),
    email:          z.string().optional(),
    redes: z.object({
      linkedin:  z.string().optional(),
      instagram: z.string().optional(),
      facebook:  z.string().optional(),
      x:         z.string().optional(),
      youtube:   z.string().optional(),
      tiktok:    z.string().optional(),
      site:      z.string().optional(),
      lattes:    z.string().optional(),
    }).default({}),
    ativo:          z.boolean().default(true),
    gerenciadoPor:  z.string().optional(),
  }),
})

/* ───────────────────────────────────────────────────────────────────
   Tema 08 — Veredito Reviews (Blog FDF, produto Ranqueado).
   Blog de review e afiliado: não tem serviços, equipe nem depoimentos.
   Tem PRODUTOS — cada produto é um arquivo, usado em três lugares:
   no bloco do ranking, na própria página de review e nos comparativos.
   ─────────────────────────────────────────────────────────────────── */

const postsT8 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-08/posts' }),
  schema: z.object({
    titulo:          z.string().min(3).max(70),
    metaDescription: z.string().max(165).default(''),
    publicadoEm:     z.union([z.string(), z.date()])
                      .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v)),
    status:          z.string().optional(),
    categoria:       z.string().optional(),
    imagemCapa:      z.string().optional(),
    imagemCapaAlt:   z.string().optional(),
    seoTitle:        z.string().max(70).optional(),
    resumo:          z.string().max(300).optional(),
    canonical:       z.string().optional(),
    noindex:         z.boolean().default(false),
    faq:             z.array(z.object({ pergunta: z.string(), resposta: z.string() })).default([]),
    kwSecundarias:   z.array(z.string()).default([]),
    geradoPorIA:     z.boolean().optional(),
    relacionados:    z.array(z.string()).optional(),
    pilar:           z.string().optional(),
    atualizadoEm:    z.union([z.string(), z.date()]).optional()
                      .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v)),
    kwPrimaria:      z.string().optional(),
    autor:           z.string().optional(),
    autorFoto:       z.string().optional(),
    autorCargo:      z.string().optional(),
    autorBio:        z.string().optional(),
    autorLinkedin:   z.string().optional(),
    autorEmail:      z.string().optional(),
    destaque:        z.boolean().default(false),   // aparece em "Mais acessados" na home
    /* Blog FDF — `ranking` monta: intro, tabela rápida, tabela comparativa,
       um bloco por produto e depois o resto do texto. `guia` é artigo comum. */
    tipo:            z.enum(['ranking', 'guia']).default('guia'),
    produtos:        z.array(z.object({
                       produto: z.string(),                // slug em content/produtos
                       selo:    z.string().optional(),     // "Melhor no geral", "Melhor custo-benefício"
                     })).default([]),
    tabelaAtributos: z.array(z.string()).default([]),     // rótulos da ficha técnica que entram na tabela comparativa
    tituloTabela:    z.string().optional(),               // H2 da tabela rápida
    tituloComparativa: z.string().optional(),             // H2 da tabela comparativa
    tituloLista:     z.string().optional(),               // H2 da lista de produtos ("Os 5 melhores ...")
    comparativos:    z.array(z.object({
                       a: z.string(), b: z.string(),       // slugs dos dois produtos -> página /<a>-vs-<b>
                       veredito: z.string().optional(),
                     })).default([]),
  }).superRefine((d, ctx) => {
    const foraDoAr = ['rascunho', 'revisao', 'revisão', 'agendado', 'lixeira']
      .includes(String(d.status ?? '').trim().toLowerCase())
    const semMeta = d.metaDescription.trim().length < 80
    const resumoServe = d.metaDescription.trim() === '' && (d.resumo ?? '').trim().length >= 80
    if (!foraDoAr && semMeta && !resumoServe) {
      ctx.addIssue({
        code: 'custom',
        path: ['metaDescription'],
        message: 'metaDescription precisa ter de 80 a 165 caracteres para publicar',
      })
    }
  }),
})

const produtosT8 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-08/produtos' }),
  // Um arquivo por produto. O corpo (markdown) é a descrição: 3 a 4
  // parágrafos que aparecem no bloco do ranking e abrem a página de review.
  schema: z.object({
    nome:            z.string().min(2),
    kwPrimaria:      z.string().optional(),               // palavra-chave da página de review; vazio = o nome do produto
    marca:           z.string().default(''),
    categoria:       z.string().optional(),               // slug de content/categorias
    imagem:          z.string().optional(),
    imagemAlt:       z.string().optional(),
    nota:            z.number().min(0).max(10),           // nota geral 0-10
    criterios:       z.array(z.object({
                       nome: z.string(), nota: z.number().min(0).max(10), texto: z.string().default(''),
                     })).default([]),
    preco:           z.string().default(''),              // "R$ 499,90" — texto, como aparece na loja
    loja:            z.string().default(''),              // "Amazon"
    linkAfiliado:    z.string().default(''),              // botão "Confira o preço"
    ofertas:         z.array(z.object({
                       loja: z.string(), preco: z.string().default(''), link: z.string(),
                     })).default([]),
    resumo:          z.string().default(''),              // uma frase, aparece na tabela e no topo do bloco
    melhorPara:      z.string().default(''),
    destaques:       z.array(z.string()).default([]),     // 3 a 5 itens com check
    pros:            z.array(z.string()).default([]),
    contras:         z.array(z.string()).default([]),
    ficha:           z.array(z.object({ rotulo: z.string(), valor: z.string() })).default([]),
    avaliacaoLoja:   z.object({ media: z.number(), total: z.number(), fonte: z.string().default('') }).optional(),
    review:          z.boolean().default(true),           // false = não gera a página própria /<slug>
    titulo:          z.string().max(70).optional(),       // H1 da página de review
    seoTitle:        z.string().max(70).optional(),
    metaDescription: z.string().max(165).default(''),
    publicadoEm:     z.union([z.string(), z.date()]).optional()
                      .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v)),
    atualizadoEm:    z.union([z.string(), z.date()]).optional()
                      .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v)),
    autor:           z.string().optional(),
    faq:             z.array(z.object({ pergunta: z.string(), resposta: z.string() })).default([]),
    status:          z.string().optional(),
    noindex:         z.boolean().default(false),
    kwPrimaria:      z.string().optional(),
  }),
})

const categoriasT8 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-08/categorias' }),
  // Página pilar da categoria (/<slug>): rankings, produtos mais bem
  // avaliados e guias daquela categoria. O corpo é o texto do pilar.
  schema: z.object({
    nome:            z.string().min(2),
    descricao:       z.string().default(''),
    seoTitle:        z.string().optional(),
    metaDescription: z.string().default(''),
    imagem:          z.string().optional(),
    icone:           z.string().optional(),
    ordem:           z.number().default(99),
    titulo:          z.string().optional(),     // H1 do pilar; ausente = nome
    faq:             z.array(z.object({ pergunta: z.string(), resposta: z.string() })).default([]),
    gerenciadoPor:   z.string().optional(),
  }),
})

const autoresT8 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-08/autores' }),
  schema: z.object({
    nome:           z.string().min(2),
    cargo:          z.string().default(''),
    foto:           z.string().optional(),
    fotoAlt:        z.string().optional(),
    bioCurta:       z.string().default(''),
    bioLonga:       z.string().default(''),
    conselho:       z.string().default(''),
    registro:       z.string().default(''),
    especialidades: z.array(z.string()).default([]),
    formacao:       z.array(z.string()).default([]),
    naMidia:        z.array(z.string()).default([]),
    email:          z.string().optional(),
    redes: z.object({
      linkedin:  z.string().optional(),
      instagram: z.string().optional(),
      facebook:  z.string().optional(),
      x:         z.string().optional(),
      youtube:   z.string().optional(),
      tiktok:    z.string().optional(),
      site:      z.string().optional(),
      lattes:    z.string().optional(),
    }).default({}),
    ativo:          z.boolean().default(true),
    gerenciadoPor:  z.string().optional(),
  }),
})

/* ───────────────────────────────────────────────────────────────────
   Tema 09 — Lume (Blog Discover, produto Ranqueado).
   Blog editorial para o Google Discover: post com foto grande, resposta
   rápida, FAQ, referências e comentários aprovados.
   ─────────────────────────────────────────────────────────────────── */

/* Ranqueado: textos ORIGINAIS que o desdobramento de um ranking gera
   (skill ranqueado-desdobrar). Sem eles, a review e a comparação usam o molde.
   - analisesT8: a review completa de UM produto (arquivo <slug-do-produto>.md),
     com palavra-chave própria pesquisada. Não repete o texto do bloco do ranking.
   - comparativosT8: o texto de UM par (arquivo <a>-vs-<b>.md, mesma ordem do
     endereço da página), com palavra-chave própria. */
const analisesT8 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-08/analises' }),
  schema: z.object({
    produto:         z.string(),                          // slug do produto
    kwPrimaria:      z.string().min(2),
    titulo:          z.string().min(3).max(70).optional(),
    seoTitle:        z.string().max(70).optional(),
    metaDescription: z.string().max(165).default(''),
    publicadoEm:     z.union([z.string(), z.date()]).transform((v) => typeof v === 'string' ? v : v.toISOString().slice(0, 10)),
    atualizadoEm:    z.union([z.string(), z.date()]).transform((v) => typeof v === 'string' ? v : v.toISOString().slice(0, 10)).optional(),
    autor:           z.string().optional(),
    status:          z.string().optional(),
    faq:             z.array(z.object({ pergunta: z.string(), resposta: z.string() })).default([]),
    geradoPorIA:     z.boolean().optional(),
  }),
})

const comparativosT8 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-08/comparativos' }),
  schema: z.object({
    a:               z.string(),
    b:               z.string(),
    kwPrimaria:      z.string().min(2),
    titulo:          z.string().min(3).max(90).optional(),
    seoTitle:        z.string().max(70).optional(),
    metaDescription: z.string().max(165).default(''),
    veredito:        z.string().optional(),
    publicadoEm:     z.union([z.string(), z.date()]).transform((v) => typeof v === 'string' ? v : v.toISOString().slice(0, 10)),
    atualizadoEm:    z.union([z.string(), z.date()]).transform((v) => typeof v === 'string' ? v : v.toISOString().slice(0, 10)).optional(),
    autor:           z.string().optional(),
    status:          z.string().optional(),
    faq:             z.array(z.object({ pergunta: z.string(), resposta: z.string() })).default([]),
    geradoPorIA:     z.boolean().optional(),
  }),
})

const postsT9 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-09/posts' }),
  schema: z.object({
    titulo:          z.string().min(3).max(110),           // Discover aceita título maior que o de busca
    subtitulo:       z.string().max(220).optional(),      // linha fina abaixo do H1
    metaDescription: z.string().max(165).default(''),
    publicadoEm:     z.union([z.string(), z.date()])
                      .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v)),
    atualizadoEm:    z.union([z.string(), z.date()]).optional()
                      .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v)),
    status:          z.string().optional(),
    categoria:       z.string().optional(),
    tags:            z.array(z.string()).default([]),
    imagemCapa:      z.string().optional(),               // mínimo 1200 px de largura (regra do Discover)
    imagemCapaAlt:   z.string().optional(),
    imagemCredito:   z.string().optional(),
    seoTitle:        z.string().max(70).optional(),
    resumo:          z.string().max(300).optional(),
    canonical:       z.string().optional(),
    noindex:         z.boolean().default(false),
    destaque:        z.boolean().default(false),
    respostaRapida:  z.object({ pergunta: z.string(), resposta: z.string() }).optional(),
    faq:             z.array(z.object({ pergunta: z.string(), resposta: z.string() })).default([]),
    referencias:     z.array(z.object({ titulo: z.string(), url: z.string(), fonte: z.string().optional() })).default([]),
    comentarios:     z.array(z.object({                   // só os APROVADOS entram aqui
                       nome: z.string(), data: z.string(), texto: z.string(),
                       resposta: z.string().optional(),     // resposta da redação
                     })).default([]),
    kwPrimaria:      z.string().optional(),
    kwSecundarias:   z.array(z.string()).default([]),
    geradoPorIA:     z.boolean().optional(),
    relacionados:    z.array(z.string()).optional(),
    pilar:           z.string().optional(),
    autor:           z.string().optional(),
    autorFoto:       z.string().optional(),
    autorCargo:      z.string().optional(),
    autorBio:        z.string().optional(),
    autorLinkedin:   z.string().optional(),
    autorEmail:      z.string().optional(),
  }).superRefine((d, ctx) => {
    const foraDoAr = ['rascunho', 'revisao', 'revisão', 'agendado', 'lixeira']
      .includes(String(d.status ?? '').trim().toLowerCase())
    const semMeta = d.metaDescription.trim().length < 80
    const resumoServe = d.metaDescription.trim() === '' && (d.resumo ?? '').trim().length >= 80
    if (!foraDoAr && semMeta && !resumoServe) {
      ctx.addIssue({ code: 'custom', path: ['metaDescription'], message: 'metaDescription precisa ter de 80 a 165 caracteres para publicar' })
    }
  }),
})


const categoriasT9 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-09/categorias' }),
  schema: z.object({
    nome:            z.string().min(2),
    descricao:       z.string().default(''),
    seoTitle:        z.string().optional(),
    metaDescription: z.string().default(''),
    imagem:          z.string().optional(),
    ordem:           z.number().default(99),
    gerenciadoPor:   z.string().optional(),
  }),
})

const autoresT9 = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tema-09/autores' }),
  schema: z.object({
    nome:           z.string().min(2),
    cargo:          z.string().default(''),
    foto:           z.string().optional(),
    fotoAlt:        z.string().optional(),
    bioCurta:       z.string().default(''),
    bioLonga:       z.string().default(''),
    conselho:       z.string().default(''),
    registro:       z.string().default(''),
    especialidades: z.array(z.string()).default([]),
    formacao:       z.array(z.string()).default([]),
    naMidia:        z.array(z.string()).default([]),
    email:          z.string().optional(),
    redes: z.object({
      linkedin:  z.string().optional(),
      instagram: z.string().optional(),
      facebook:  z.string().optional(),
      x:         z.string().optional(),
      youtube:   z.string().optional(),
      tiktok:    z.string().optional(),
      site:      z.string().optional(),
      lattes:    z.string().optional(),
    }).default({}),
    ativo:          z.boolean().default(true),
    gerenciadoPor:  z.string().optional(),
  }),
})

export const collections = {
  servicos, equipe, depoimentos, posts, autores, categorias,
  postsT8, produtosT8, categoriasT8, autoresT8, analisesT8, comparativosT8,
  postsT9, categoriasT9, autoresT9,
  servicosT3, equipeT3, depoimentosT3, postsT3, autoresT3, categoriasT3,
  servicosT4, equipeT4, depoimentosT4, postsT4, autoresT4, categoriasT4,
  servicosT5, equipeT5, depoimentosT5, postsT5, autoresT5, categoriasT5,
  servicosT6, equipeT6, depoimentosT6, postsT6, autoresT6, categoriasT6,
  servicosT7, equipeT7, depoimentosT7, postsT7, autoresT7, categoriasT7,
}
