/**
 * lib/recursos.ts — o que o painel mostra depende do layout do site (PURO:
 * sem fs, sem React; serve à tela e à API).
 *
 * O painel nasceu para site de serviço (Link Flow). Com os layouts de blog do
 * Ranqueado, cada layout declara no catálogo (_astro/src/config/
 * catalogo-layouts.json -> lib/catalogo-layouts.ts) as partes que tem:
 *   posts       Posts e Categorias (todos)
 *   servicos    Serviços (SEO local)
 *   paginas     Páginas, estrutura, menus, Home/Sobre/Contato (SEO local)
 *   contato     Formulários e leads
 *   produtos    Produtos e rankings (Blog FDF)
 *   discover    Campos de revista no editor de posts (Blog Discover)
 *   comentarios Moderação de comentários (Blog Discover)
 * e o tamanho máximo do título do post (`tituloMax`).
 *
 * Sem layout identificado (site sem tema-ativo.json), vale o painel de
 * sempre: o de site de serviço.
 */
import { CATALOGO_LAYOUTS } from "@/lib/catalogo-layouts";

export type Recurso =
  | "posts" | "servicos" | "paginas" | "contato"
  | "produtos" | "discover" | "comentarios";

export interface RecursosLayout {
  tema: string | null;
  produto: string;
  recursos: Recurso[];
  tituloMax: number;
}

export const RECURSOS_PADRAO: RecursosLayout = {
  tema: null,
  produto: "linkflow",
  recursos: ["posts", "servicos", "paginas", "contato"],
  tituloMax: 70,
};

export function recursosDoTema(tema: string | null): RecursosLayout {
  const l = tema ? CATALOGO_LAYOUTS.find((x) => x.tema === tema) : undefined;
  if (!l) return { ...RECURSOS_PADRAO, tema };
  return { tema, produto: l.produto, recursos: l.recursos as Recurso[], tituloMax: l.tituloMax };
}

export function temRecurso(r: RecursosLayout, recurso: Recurso): boolean {
  return r.recursos.includes(recurso);
}
