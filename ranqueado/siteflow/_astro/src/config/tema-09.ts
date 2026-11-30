/* ─────────────────────────────────────────────────────────────────────────
   Tema 09 — Lume
   Produto: Ranqueado (Blog Discover — editorial para o Google Discover).

   Conteúdo 100% fictício: revista, autores, textos e comentários são de
   exemplo. As fotos de demonstração vêm de picsum.photos (aleatórias, só
   para mostrar o layout) e são trocadas pelas fotos reais do cliente.

   Rotas: link interno com o prefixo /tema-09 (o promover_tema.py troca
   por / no site do cliente). Canonical sempre `${dominio}/<slug>/`.
   ───────────────────────────────────────────────────────────────────────── */

export const site = {
  nome:        'Lume',
  nomeLongo:   'Lume — bem-estar, casa, beleza e dinheiro',
  nomeBreve:   'Lume',
  slogan:      'Leitura boa para o seu dia',
  dominio:     'https://lume.example',
  painelUrl:   '',
  whatsappFlutuante: false,
  whatsappMensagem:  '',

  descricao:   'Revista digital de bem-estar, casa, beleza e dinheiro: textos diretos, com fonte, para quem quer resolver o dia a dia sem enrolação.',
  logo:        { src: '', alt: 'Lume' },
  ogImagem:    '',
  favicon:     '',
  rotaBase:    '/tema-09',

  nap: {
    email:    'redacao@lume.example',
    whatsapp: '',
    telefone: '',
  },

  /* Redes sociais — só no rodapé (decisão do produto) e no JSON-LD. */
  redes: [
    { nome: 'Instagram', href: 'https://example.com/instagram' },
    { nome: 'TikTok',    href: 'https://example.com/tiktok' },
    { nome: 'YouTube',   href: 'https://example.com/youtube' },
    { nome: 'Facebook',  href: 'https://example.com/facebook' },
  ],

  /* Menu de categorias (linha abaixo do logotipo) */
  nav: [
    { label: 'Bem-estar', href: '/tema-09/bem-estar' },
    { label: 'Casa',      href: '/tema-09/casa' },
    { label: 'Beleza',    href: '/tema-09/beleza' },
    { label: 'Dinheiro',  href: '/tema-09/dinheiro' },
    { label: 'Últimas',   href: '/tema-09/blog' },
  ],

  navFooterColunas: [
    {
      titulo: 'Editorias',
      itens: [
        { label: 'Bem-estar', href: '/tema-09/bem-estar' },
        { label: 'Casa',      href: '/tema-09/casa' },
        { label: 'Beleza',    href: '/tema-09/beleza' },
        { label: 'Dinheiro',  href: '/tema-09/dinheiro' },
      ],
    },
    {
      titulo: 'A Lume',
      itens: [
        { label: 'Sobre e equipe',     href: '/tema-09/sobre' },
        { label: 'Política editorial', href: '/tema-09/politica-editorial' },
        { label: 'Contato',            href: '/tema-09/contato' },
        { label: 'Feed RSS',           href: '/tema-09/rss.xml' },
      ],
    },
    {
      titulo: 'Legal',
      itens: [
        { label: 'Política de Privacidade', href: '/tema-09/politica-de-privacidade' },
        { label: 'Termos de Uso',           href: '/tema-09/termos-de-uso' },
      ],
    },
  ],

  /* Quantos posts por página do feed (rolagem infinita carrega a próxima) */
  postsPorPagina: 6,

  sobre: {
    titulo: 'Sobre a Lume',
    paragrafos: [
      'A Lume é uma revista digital sobre a vida prática: bem-estar, casa, beleza e dinheiro, escrita por quem entende do assunto e checada antes de ir ao ar.',
      'Todo texto tem autor identificado, data de atualização e, quando cita número, estudo ou regra, a fonte aparece no fim, em "Referências do artigo".',
      'A revista se mantém com publicidade. Anunciante não escolhe pauta nem lê texto antes da publicação.',
    ],
  },

  /* §6.2 do MD — preenchido com EXEMPLO por ser tema de referência */
  legal: {
    exemplo: true,
    versaoPolitica: '1.0',
    atualizadaEm:   '2026-11-06',
    controlador: {
      razaoSocial: 'Lume Conteúdo Digital Ltda.',
      cnpj:        '00.000.000/0001-00',
      endereco:    'Endereço de exemplo — preencher com o endereço do responsável pelo site',
    },
    encarregado: {
      nomeado: false,
      canal:   'privacidade@lume.example',
      observacao: 'Sem encarregado nomeado: o site trata poucos dados pessoais (comentários e contato) e nenhum dado sensível.',
    },
    canalTitular: 'privacidade@lume.example',
    basesLegais: [
      { finalidade: 'Publicar e moderar comentários', base: 'Consentimento (art. 7º, I)' },
      { finalidade: 'Responder mensagens do formulário de contato', base: 'Legítimo interesse (art. 7º, IX)' },
      { finalidade: 'Medição de audiência do site', base: 'Consentimento (art. 7º, I)' },
      { finalidade: 'Exibição de publicidade', base: 'Consentimento (art. 7º, I)' },
    ],
    retencao: [
      { finalidade: 'Comentários publicados', prazo: 'Enquanto o artigo estiver no ar ou até o pedido de exclusão' },
      { finalidade: 'Comentários não aprovados', prazo: '90 dias a partir do envio' },
      { finalidade: 'Mensagens do formulário de contato', prazo: '12 meses a partir do envio' },
      { finalidade: 'Registro de consentimento de cookies', prazo: '5 anos a partir do registro' },
    ],
    compartilhamento: [
      { destinatario: 'Provedor de hospedagem do site', finalidade: 'Armazenamento das páginas e dos formulários' },
    ],
    transferenciaInternacional: 'Há transferência internacional limitada: a ferramenta de medição de audiência e parceiros de publicidade têm servidores fora do Brasil e recebem apenas dados de navegação.',
    cookies: [
      { categoria: 'Necessários', finalidade: 'Lembrar a escolha do aviso de cookies e proteger os formulários contra envio automatizado.', retencao: '12 meses', base: 'Legítimo interesse', compartilhamento: 'Nenhum' },
      { categoria: 'Analíticos',  finalidade: 'Contar visitas e medir quais textos são mais lidos.', retencao: '14 meses', base: 'Consentimento', compartilhamento: 'Ferramenta de medição de audiência' },
    ],
    formularios: [
      { nome: 'Comentário', campos: 'Nome, e-mail (não publicado) e comentário', finalidade: 'Moderar e publicar o comentário no artigo' },
      { nome: 'Contato', campos: 'Nome, e-mail e mensagem', finalidade: 'Responder à mensagem enviada' },
    ],
    medicao: [
      { ferramenta: 'Medição de audiência do site', dado: 'Páginas visitadas, origem do acesso e tipo de dispositivo. Sem coleta de IP completo.' },
    ],
    termos: {
      naoSubstitui:  'Os textos têm finalidade informativa e não substituem orientação individual de médico, nutricionista, advogado, contador ou outro profissional habilitado.',
      foro:          { cidade: 'São Paulo', uf: 'SP' },
      vigenciaDesde: '2026-11-06',
    },
  },

  /* Aviso de cookies: sem anúncio por padrão. Se o blog tiver AdSense (ou outro
     anúncio), a skill ranqueado-site troca este texto e mantém a categoria
     Marketing da política de privacidade; sem anúncio, ela tira essa categoria. */
  cookieBanner: {
    registroConsentimento: true,
    descricao: 'Usamos cookies para o site funcionar e, com sua permissão, para medir a audiência.',
  },
}
