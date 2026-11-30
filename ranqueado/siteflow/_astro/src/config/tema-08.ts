/* ─────────────────────────────────────────────────────────────────────────
   Tema 08 — Veredito Reviews
   Produto: Ranqueado (Blog FDF — review de produto + link de afiliado).

   Conteúdo 100% fictício. Site, marcas, produtos, preços, notas, autores e
   lojas são de exemplo — tema de referência não embute produto real nem
   marca de terceiro. Os links de afiliado apontam para example.com.

   Rotas: todo link interno é escrito com o prefixo /tema-08 (o
   promover_tema.py troca por / quando o tema vai para o site do cliente).
   Canonical é sempre `${dominio}/<slug>/`, sem prefixo.
   ───────────────────────────────────────────────────────────────────────── */

export const site = {
  nome:        'Veredito Reviews',
  nomeLongo:   'Veredito Reviews — comparativos e análises de produtos',
  nomeBreve:   'Veredito',
  slogan:      'A gente compara para você comprar uma vez só',
  dominio:     'https://veredito.example',
  painelUrl:   '',
  whatsappFlutuante: false,
  whatsappMensagem:  '',

  descricao:   'Rankings e análises de eletrodomésticos e utilidades para a casa. Comparamos ficha técnica, avaliações de compradores e preço para indicar o produto certo para cada uso.',
  logo:        { src: '', alt: 'Veredito Reviews' },
  ogImagem:    '',
  favicon:     '',

  /* Base de rota do tema (o promover_tema.py troca '/tema-08' por '/') */
  rotaBase:    '/tema-08',

  /* Sem endereço físico: blog de review não é negócio local. O e-mail é o
     canal de contato e de privacidade. */
  nap: {
    email:    'contato@veredito.example',
    whatsapp: '',
    telefone: '',
  },

  /* Redes sociais — rodapé e JSON-LD (sameAs). Vazio = não aparece. */
  redes: [
    { nome: 'Instagram', href: 'https://example.com/instagram' },
    { nome: 'YouTube',   href: 'https://example.com/youtube' },
    { nome: 'TikTok',    href: 'https://example.com/tiktok' },
    { nome: 'Facebook',  href: 'https://example.com/facebook' },
  ],

  /* Menu principal: categorias (páginas pilar). O "Comparar" fica fixo à direita. */
  nav: [
    { label: 'Cozinha',       href: '/tema-08/cozinha' },
    { label: 'Café',          href: '/tema-08/cafe' },
    { label: 'Limpeza',       href: '/tema-08/limpeza' },
    { label: 'Ventilação',    href: '/tema-08/ventilacao' },
    { label: 'Todas as análises', href: '/tema-08/blog' },
  ],

  navFooterColunas: [
    {
      titulo: 'Categorias',
      itens: [
        { label: 'Cozinha',  href: '/tema-08/cozinha' },
        { label: 'Café',     href: '/tema-08/cafe' },
        { label: 'Limpeza',  href: '/tema-08/limpeza' },
        { label: 'Ventilação', href: '/tema-08/ventilacao' },
        { label: 'Todas as análises', href: '/tema-08/blog' },
        { label: 'Comparar produtos', href: '/tema-08/comparar' },
      ],
    },
    {
      titulo: 'O site',
      itens: [
        { label: 'Sobre o Veredito',       href: '/tema-08/sobre' },
        { label: 'Como avaliamos',         href: '/tema-08/diretrizes-editoriais' },
        { label: 'Divulgação de afiliados', href: '/tema-08/divulgacao-de-afiliados' },
        { label: 'Contato',                href: '/tema-08/contato' },
      ],
    },
    {
      titulo: 'Legal',
      itens: [
        { label: 'Política de Privacidade', href: '/tema-08/politica-de-privacidade' },
        { label: 'Termos de Uso',           href: '/tema-08/termos-de-uso' },
      ],
    },
  ],

  /* Aviso curto de afiliado — topo do ranking/review e rodapé. */
  avisoAfiliado: 'Quando você compra por um link deste site, podemos receber uma comissão da loja. O preço para você não muda, e a comissão não decide a ordem do ranking.',

  /* Home */
  home: {
    titulo:    'Compare antes de comprar e acerte de primeira',
    destaque:  'acerte de primeira',
    descricao: 'Rankings e análises de produtos para a casa com ficha técnica, nota por critério e o que dizem os compradores — para você escolher em minutos, não em horas.',
  },

  /* Faixa "Como avaliamos" (home e diretrizes editoriais) */
  metodologia: [
    { icone: 'lista',   titulo: 'Ficha técnica conferida', descricao: 'Comparamos as especificações oficiais de cada modelo, item por item, na mesma tabela.' },
    { icone: 'estrela', titulo: 'Opinião de quem comprou', descricao: 'Lemos as avaliações verificadas nas lojas para achar o defeito que a ficha não mostra.' },
    { icone: 'balanca', titulo: 'Nota por critério',       descricao: 'Cada produto recebe uma nota de 0 a 10 por critério. A nota geral é a média ponderada.' },
    { icone: 'relogio', titulo: 'Revisão constante',       descricao: 'Preço e disponibilidade mudam toda semana. Os rankings são revisados e a data fica visível.' },
  ],

  /* Por que confiar (home) */
  confianca: [
    { titulo: 'Independência', descricao: 'Nenhuma marca paga para entrar no ranking ou subir de posição.' },
    { titulo: 'Transparência', descricao: 'Mostramos os critérios e a nota de cada um. Você pode discordar com base nos mesmos dados.' },
    { titulo: 'Contras sempre visíveis', descricao: 'Todo produto tem pontos fracos. Se não achamos nenhum, não analisamos direito.' },
    { titulo: 'Atualização com data', descricao: 'A data de atualização aparece no topo de cada página. Ranking velho não fica no ar como se fosse novo.' },
  ],

  /* Página "Sobre" */
  sobre: {
    titulo:    'Sobre o Veredito Reviews',
    paragrafos: [
      'O Veredito nasceu de uma frustração comum: passar horas lendo avaliações contraditórias e ainda assim comprar o produto errado.',
      'Aqui cada ranking parte da ficha técnica oficial, cruza com as avaliações verificadas de quem comprou e termina numa nota por critério. O resultado é uma lista curta, com o motivo de cada escolha e os defeitos de cada produto à vista.',
      'O site é mantido por anúncios de afiliados: quando você compra por um dos nossos links, a loja nos paga uma comissão. Isso não muda o preço para você nem a ordem do ranking.',
    ],
  },

  /* Página "Divulgação de afiliados" */
  afiliados: {
    lojas: ['Amazon', 'Mercado Livre', 'Magazine Luiza'],
    atualizadaEm: '2026-11-06',
  },

  /* §6.2 do MD — preenchido com EXEMPLO por ser tema de referência */
  legal: {
    exemplo: true,
    versaoPolitica: '1.0',
    atualizadaEm:   '2026-11-06',
    controlador: {
      razaoSocial: 'Veredito Conteúdo Digital Ltda.',
      cnpj:        '00.000.000/0001-00',
      endereco:    'Endereço de exemplo — preencher com o endereço do responsável pelo site',
    },
    encarregado: {
      nomeado: false,
      canal:   'privacidade@veredito.example',
      observacao: 'Sem encarregado nomeado: o site não trata dado sensível e o volume de dados pessoais é baixo (só o formulário de contato).',
    },
    canalTitular: 'privacidade@veredito.example',
    basesLegais: [
      { finalidade: 'Responder mensagens do formulário de contato', base: 'Legítimo interesse (art. 7º, IX)' },
      { finalidade: 'Medição de audiência do site',                  base: 'Consentimento (art. 7º, I)' },
      { finalidade: 'Atribuição de vendas pelos links de afiliado',  base: 'Consentimento (art. 7º, I)' },
    ],
    retencao: [
      { finalidade: 'Mensagens do formulário de contato', prazo: '12 meses a partir do envio' },
      { finalidade: 'Registro de consentimento de cookies', prazo: '5 anos a partir do registro' },
    ],
    compartilhamento: [
      { destinatario: 'Lojas parceiras (programas de afiliados)', finalidade: 'Identificar que a compra veio de um link do site, para pagamento da comissão' },
      { destinatario: 'Provedor de hospedagem do site',          finalidade: 'Armazenamento das páginas e dos formulários' },
    ],
    transferenciaInternacional: 'Há transferência internacional limitada: a ferramenta de medição de audiência e alguns programas de afiliados têm servidores fora do Brasil e recebem apenas dados de navegação.',
    cookies: [
      { categoria: 'Necessários', finalidade: 'Lembrar a escolha do banner de cookies e proteger o formulário contra envio automatizado.', retencao: '12 meses', base: 'Legítimo interesse', compartilhamento: 'Nenhum' },
      { categoria: 'Analíticos',  finalidade: 'Contar visitas e medir quais análises são mais lidas.', retencao: '14 meses', base: 'Consentimento', compartilhamento: 'Ferramenta de medição de audiência' },
      { categoria: 'Marketing',   finalidade: 'Atribuir a compra feita na loja parceira ao link de afiliado clicado no site.', retencao: 'Definida por cada loja parceira', base: 'Consentimento', compartilhamento: 'Lojas parceiras dos programas de afiliados' },
    ],
    formularios: [
      { nome: 'Contato', campos: 'Nome, e-mail e mensagem', finalidade: 'Responder à mensagem enviada' },
    ],
    medicao: [
      { ferramenta: 'Medição de audiência do site', dado: 'Páginas visitadas, origem do acesso e tipo de dispositivo. Sem coleta de IP completo.' },
    ],
    termos: {
      naoSubstitui:  'As análises têm finalidade informativa. Preço, estoque e condições de venda são definidos pela loja e podem mudar sem aviso; confira sempre na página da loja antes de comprar. A compra é feita diretamente com a loja, que responde pela entrega, pela troca e pela garantia.',
      foro:          { cidade: 'São Paulo', uf: 'SP' },
      vigenciaDesde: '2026-11-06',
    },
  },

  cookieBanner: { registroConsentimento: true },
}
