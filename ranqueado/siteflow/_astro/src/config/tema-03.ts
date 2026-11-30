/* ─────────────────────────────────────────────────────────────────────────
   Tema 03 — Vértice Institucional
   Nicho: serviço profissional (contabilidade / consultoria)

   Conteúdo 100% fictício. Escritório, endereço, telefone, CNPJ, CRC e
   depoimentos são de exemplo, criados para o tema de referência.
   Nenhum texto foi copiado da referência visual usada na composição.
   ───────────────────────────────────────────────────────────────────────── */

export const site = {
  nome:        'Vértice Contabilidade',
  nomeBreve:   'Vértice',
  slogan:      'Números claros, decisões seguras',
  dominio:     'https://vertice.example',

  /* Formulário de contato e WhatsApp.
     painelUrl: URL https do painel do cliente (ex.: 'https://painel.seudominio.com.br').
       Vazio na prévia local — o formulário mostra um aviso e não envia. É preenchido
       na publicação (fase2-site-astro ETAPA 6.2 / novo-cliente.sh); nunca inventar.
     whatsappFlutuante: botão fixo no canto da tela; só aparece se nap.whatsapp existir.
     whatsappMensagem: texto inicial do botão flutuante; vazio = mensagem neutra padrão. */
  painelUrl:         '',
  whatsappFlutuante: true,
  whatsappMensagem:  '',
  cnpj:        '00.000.000/0001-00',
  anoFundacao: 2003,

  /* Identidade e dados estruturados (JSON-LD, Open Graph). Todos opcionais:
     campo ausente = a propriedade é omitida. Valores abaixo são de demonstração. */
  descricao:   'Escritório de contabilidade com contabilidade consultiva, gestão fiscal, departamento pessoal e BPO financeiro.',
  schemaTipo:  ['AccountingService', 'LocalBusiness'],
  credencial:  { conselho: 'CRC-PR', registro: '006.482/O' },
  funcionamento: [
    { dias: ['seg', 'ter', 'qua', 'qui'], abre: '08:00', fecha: '18:00' },
    { dias: ['sex'],                      abre: '08:00', fecha: '17:00' },
  ],
  areaAtendimento: ['Londrina', 'Paraná'],

  nap: {
    logradouro:  'Rua Exemplo, 100',
    complemento: 'Conjunto 1204',
    bairro:      'Centro',
    cidade:      'Londrina',
    uf:          'PR',
    cep:         '00000-000',
    enderecoFormatado: 'Rua Exemplo, 100 — Conjunto 1204, Centro, Londrina — PR · CEP 00000-000',
    telefone:    '(43) 0000-0000',
    telefone2:   '(43) 0000-0000',
    whatsapp:    '5543900000000',
    email:       'contato@vertice.example',
  },

  /* Mapa embedado — item B da composição. Sem chave de API. */
  mapaSrc: 'https://www.google.com/maps?q=' +
           encodeURIComponent('Rua Exemplo, 100, Centro, Londrina - PR') +
           '&output=embed',

  horarios: [
    { dia: 'Segunda a Quinta', hora: '8h às 12h e 13h30 às 18h' },
    { dia: 'Sexta',            hora: '8h às 12h e 13h30 às 17h' },
    { dia: 'Sábado e Domingo', hora: 'Fechado' },
  ],

  redes: [
    { nome: 'LinkedIn',  href: 'https://example.com/linkedin' },
    { nome: 'Instagram', href: 'https://example.com/instagram' },
    { nome: 'Facebook',  href: 'https://example.com/facebook' },
    { nome: 'YouTube',   href: 'https://example.com/youtube' },
  ],

  nav: [
    { label: 'Home',        href: '/tema-03' },
    { label: 'Sobre',       href: '/tema-03/sobre' },
    { label: 'Serviços',    href: '/tema-03/servicos' },
    { label: 'Consultoria', href: '/tema-03/contabilidade-consultiva' },
    { label: 'Blog',        href: '/tema-03/blog' },
    { label: 'Contato',     href: '/tema-03/contato' },
  ],

  navFooterColunas: [
    {
      titulo: 'Serviços',
      itens: [
        { label: 'Contabilidade Consultiva',   href: '/tema-03/contabilidade-consultiva' },
        { label: 'Gestão Fiscal e Tributária', href: '/tema-03/gestao-fiscal-tributaria' },
        { label: 'Departamento Pessoal',       href: '/tema-03/departamento-pessoal' },
        { label: 'Abertura de Empresas',       href: '/tema-03/abertura-de-empresas' },
        { label: 'BPO Financeiro',             href: '/tema-03/bpo-financeiro' },
        { label: 'Planejamento Tributário',    href: '/tema-03/planejamento-tributario' },
      ],
    },
    {
      titulo: 'Escritório',
      itens: [
        { label: 'Quem somos',           href: '/tema-03/sobre' },
        { label: 'Contabilidade consultiva', href: '/tema-03/contabilidade-consultiva' },
        { label: 'Blog',                 href: '/tema-03/blog' },
        { label: 'Onde estamos',         href: '/tema-03/contato' },
      ],
    },
    {
      titulo: 'Legal',
      itens: [
        { label: 'Política de Privacidade', href: '/tema-03/politica-de-privacidade' },
        { label: 'Termos de Uso',           href: '/tema-03/termos-de-uso' },
      ],
    },
  ],

  /* Prova — diferenciais (4 cards) */
  diferenciais: [
    {
      icone: 'CT',
      titulo: 'Contador responsável, não atendente',
      descricao: 'Cada cliente tem um contador designado e o contato direto dele. Nada de fila de protocolo para tirar uma dúvida de fechamento.',
    },
    {
      icone: 'PR',
      titulo: 'Obrigações entregues antes do prazo',
      descricao: 'Calendário próprio com folga de cinco dias sobre o prazo legal. Em 22 anos, nenhuma multa por atraso de entrega.',
    },
    {
      icone: 'RG',
      titulo: 'Revisão de regime todo ano',
      descricao: 'Simples, Presumido e Real recalculados sobre o seu faturamento real antes de cada virada de exercício.',
    },
    {
      icone: 'RL',
      titulo: 'Relatório gerencial mensal',
      descricao: 'Margem, ponto de equilíbrio e carga tributária efetiva em uma página, até o quinto dia útil.',
    },
  ],

  /* Abordagem — setores atendidos (bloco escuro) */
  setores: [
    { icone: 'CV', titulo: 'Comércio e varejo',      descricao: 'Substituição tributária, ICMS interestadual e controle de estoque fiscal.' },
    { icone: 'PS', titulo: 'Prestadores de serviço', descricao: 'ISS por município, retenções na fonte e enquadramento de atividade.' },
    { icone: 'IC', titulo: 'Indústria e confecção',  descricao: 'Custo de produção, crédito de insumos e apuração de IPI.' },
    { icone: 'CC', titulo: 'Clínicas e consultórios', descricao: 'Equiparação hospitalar, pró-labore de sócios e folha de plantonistas.' },
    { icone: 'CO', titulo: 'Construção civil',       descricao: 'Regime especial, medição por obra e INSS sobre a nota de serviço.' },
    { icone: 'ND', titulo: 'Negócios digitais',      descricao: 'Receita recorrente, marketplace e faturamento para o exterior.' },
  ],

  /* Pilares — missão, visão, valores (página Sobre) */
  pilares: [
    {
      icone: 'MI',
      titulo: 'Missão',
      corpo: 'Traduzir a contabilidade em informação que o empresário usa para decidir — preço, contratação, investimento e retirada.',
    },
    {
      icone: 'VI',
      titulo: 'Visão',
      corpo: 'Ser o escritório que o cliente consulta antes de decidir, não apenas o que entrega a obrigação depois do fato.',
    },
    {
      icone: 'VA',
      titulo: 'Valores',
      corpo: 'Cinco compromissos que orientam cada atendimento:',
      lista: [
        'Prazo cumprido sem cobrança',
        'Resposta em até um dia útil',
        'Linguagem sem jargão',
        'Sigilo sobre o número do cliente',
        'Recomendar o que serve, não o que rende',
      ],
    },
  ],

  /* Trajetória — página Sobre */
  marcos: [
    { ano: '2003', titulo: 'Abertura do escritório', corpo: 'Duas salas no centro de Londrina e nove clientes, quase todos do comércio da região.' },
    { ano: '2009', titulo: 'Departamento pessoal próprio', corpo: 'A folha sai de fora e passa a ser feita internamente, com equipe dedicada.' },
    { ano: '2015', titulo: 'Consultoria tributária', corpo: 'Revisão anual de regime vira serviço padrão para toda a carteira, sem custo adicional.' },
    { ano: '2019', titulo: 'Escrituração digitalizada', corpo: 'Fim do malote. Documento entra por portal e o cliente acompanha o andamento.' },
    { ano: '2024', titulo: 'BPO financeiro', corpo: 'Contas a pagar e receber passam a ser operados para clientes sem retaguarda administrativa.', atual: true },
  ],

  tags: [
    { label: '#ContabilidadeConsultiva', href: '/tema-03/contabilidade-consultiva' },
    { label: '#PlanejamentoTributário',  href: '/tema-03/planejamento-tributario' },
    { label: '#SimplesNacional',         href: '/tema-03/regime-tributario-simples-ou-presumido' },
    { label: '#DepartamentoPessoal',     href: '/tema-03/departamento-pessoal' },
    { label: '#BPOFinanceiro',           href: '/tema-03/bpo-financeiro' },
    { label: '#AberturaDeEmpresa',       href: '/tema-03/abertura-de-empresas' },
    { label: '#FluxoDeCaixa',            href: '/tema-03/fluxo-de-caixa-para-pequenas-empresas' },
    { label: '#ProLabore',               href: '/tema-03/pro-labore-e-distribuicao-de-lucros' },
    { label: '#Londrina',                href: '/tema-03/contato' },
    { label: '#ContadorPR',              href: '/tema-03/sobre' },
  ],

  buscasFrequentes: [
    { label: 'escritório de contabilidade londrina',   href: '/tema-03/servicos' },
    { label: 'contador para prestador de serviço',     href: '/tema-03/contabilidade-consultiva' },
    { label: 'abrir empresa em londrina',              href: '/tema-03/abertura-de-empresas' },
    { label: 'planejamento tributário pr',             href: '/tema-03/planejamento-tributario' },
    { label: 'trocar de contador',                     href: '/tema-03/contato' },
    { label: 'departamento pessoal terceirizado',      href: '/tema-03/departamento-pessoal' },
    { label: 'bpo financeiro para pequena empresa',    href: '/tema-03/bpo-financeiro' },
    { label: 'simples nacional ou lucro presumido',    href: '/tema-03/regime-tributario-simples-ou-presumido' },
    { label: 'contabilidade para clínica médica',      href: '/tema-03/contabilidade-consultiva' },
    { label: 'contador em londrina centro',            href: '/tema-03/contato' },
  ],

  faq: [
    {
      pergunta: 'Como funciona a troca de contador? Preciso esperar o fim do ano?',
      resposta: 'Não. A troca pode ser feita em qualquer mês. Solicitamos ao escritório anterior os arquivos digitais, os livros e as guias em aberto, e assumimos a partir da competência seguinte. O processo leva de sete a quinze dias e não interrompe nenhuma entrega.',
    },
    {
      pergunta: 'Vocês atendem empresas fora de Londrina?',
      resposta: 'Sim. Cerca de um terço da carteira fica em outras cidades do Paraná e em São Paulo. Documento entra pelo portal e as reuniões são por vídeo, com a mesma periodicidade do atendimento presencial.',
    },
    {
      pergunta: 'O que está incluído na mensalidade?',
      resposta: 'Escrituração contábil e fiscal, apuração e guias, folha de pagamento, obrigações acessórias, balanço anual, revisão de regime tributário e o relatório gerencial mensal. Abertura, alteração contratual e perícia são cobrados à parte.',
    },
    {
      pergunta: 'Quanto tempo demora para abrir uma empresa?',
      resposta: 'Com a documentação completa, de cinco a dez dias úteis para CNPJ, inscrição estadual quando aplicável e alvará provisório. Atividades que exigem licença sanitária ou ambiental dependem do prazo do órgão e podem levar mais.',
    },
    {
      pergunta: 'Meu faturamento é pequeno. Vale a pena sair do MEI?',
      resposta: 'Depende do limite e do tipo de cliente. Acima do teto do MEI a migração é obrigatória, mas ela também compensa antes disso quando você precisa emitir nota para empresa que retém tributo ou contratar mais de um funcionário. Fazemos essa conta na primeira reunião, sem compromisso.',
    },
    {
      pergunta: 'Quem responde quando tenho uma dúvida urgente?',
      resposta: 'O contador responsável pela sua empresa, no WhatsApp direto dele. Não há central de atendimento nem abertura de chamado para pergunta simples.',
    },
  ],

  /* ─────────────────────────────────────────────────────────────────
     Textos das páginas — títulos, chamadas (CTAs), descrições de seção,
     hero e imagens. As páginas do layout leem daqui; nada de nicho fica
     escrito no código. Valores abaixo são da DEMONSTRAÇÃO (escritório de
     contabilidade): em site real, cada texto é reescrito para o negócio do
     cliente — o guardião da prévia reprova texto igual ao da demonstração.
     Marcadores aceitos: {nome} {nomeBreve} {cidade} {uf} {anoFundacao} {anos}.
     Campo `...SemAnos` = versão usada quando anoFundacao está vazio.
     ───────────────────────────────────────────────────────────────── */
  textos: {
    /* Botão do cabeçalho em todas as páginas (menos Contato) */
    cabecalhoCta: { texto: 'Falar com um contador', href: '/tema-03/contato' },

    home: {
      seo: {
        titulo:          '{nome} — Escritório de Contabilidade em Londrina — PR',
        metaDescription: 'Escritório de contabilidade em Londrina há mais de 20 anos. Contabilidade consultiva, gestão fiscal, departamento pessoal e BPO financeiro, com contador responsável e relatório gerencial mensal.',
      },
      hero: {
        eyebrow:     'Contabilidade e consultoria · {cidade} — {uf}',
        titulo:      'Contabilidade que responde antes de você decidir',
        lead:        'Fechamento no prazo é o mínimo. O que muda o seu negócio é ter um contador que senta com você para revisar margem, carga tributária e caixa antes da decisão — não depois do prejuízo.',
        ctaPrim:     { texto: 'Solicitar proposta', href: '/tema-03/contato' },
        ctaSec:      { texto: 'Ver como trabalhamos', href: '/tema-03/contabilidade-consultiva' },
        nota:        'Atendemos Londrina, região e empresas de outros estados por atendimento remoto.',
        imagem:      'https://images.unsplash.com/photo-1600880292089-90a7e086ee0c?w=720&h=560&fit=crop&auto=format',
        imagemAlt:   'Contadora da Vértice revisando resultados com um cliente',
        provaTexto:  'de escritório aberto em Londrina',
      },
      servicos: {
        titulo:    'O que fazemos pela sua empresa',
        descricao: 'Seis frentes que cobrem a rotina obrigatória e a decisão que vem depois dela.',
      },
      proposito: {
        titulo: 'Um escritório que cresceu junto com a carteira, não em cima dela',
        paragrafos: [
          'A Vértice abriu em {anoFundacao} com duas salas no centro de Londrina e nove clientes. Hoje são pouco mais de duzentas empresas atendidas — número que segue limitado de propósito, porque cada cliente tem um contador designado e isso não escala sem perder qualidade.',
          'O que mudou nesses anos foi o tipo de pergunta que chega. No começo eram guias e prazos. Hoje é qual regime adotar, se compensa contratar, quanto o sócio pode retirar sem comprometer o caixa. A contabilidade continua sendo a base — o que se faz com ela é o serviço.',
          'Não vendemos software, não indicamos banco e não ganhamos comissão de nenhum fornecedor. A recomendação que damos é a que serve para a empresa.',
        ],
        imagem:    'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=760&h=620&fit=crop&auto=format',
        imagemAlt: 'Equipe da Vértice Contabilidade no escritório',
      },
      prova: {
        titulo:    'Por que empresas trocam de escritório e ficam',
        descricao: 'Quatro compromissos que valem para toda a carteira, do MEI que saiu do teto à indústria com cem funcionários.',
      },
      abordagem: {
        titulo:    'Setores que já conhecemos por dentro',
        descricao: 'Cada atividade tem uma armadilha fiscal própria. Estes são os segmentos em que já erramos, aprendemos e hoje entregamos sem sobressalto.',
      },
      depoimentosDescricao: 'Depoimentos de empresários atendidos pelo escritório.',
      faqTitulo:            'Perguntas que chegam antes da proposta',
      localizacaoDescricao: 'Escritório no centro de Londrina, com estacionamento no próprio edifício. Atendimento presencial com hora marcada.',
      postsDescricao:       'Explicações escritas pelos contadores do escritório, sem jargão e sem promessa de economia mágica.',
      cta: {
        titulo:    'Quer saber quanto a sua empresa está pagando a mais?',
        descricao: 'Enviamos um comparativo dos três regimes sobre os seus últimos doze meses, sem custo e sem compromisso de contratação.',
        primTexto: 'Solicitar o comparativo',
        nota:      'Retorno em até um dia útil, feito pelo contador — não por atendente.',
      },
    },

    sobre: {
      seo: {
        titulo:                 'Sobre a {nome} — {anos} anos em Londrina',
        tituloSemAnos:          'Sobre a {nome}',
        metaDescription:        'Escritório de contabilidade em Londrina desde {anoFundacao}. Conheça a equipe, a trajetória e o modo de trabalho da {nome}, com contador responsável por cliente.',
        metaDescriptionSemAnos: 'Escritório de contabilidade em Londrina. Conheça a equipe, a trajetória e o modo de trabalho da {nome}, com contador responsável por cliente.',
      },
      pageHero: {
        eyebrow:       'Sobre o escritório',
        titulo:        '{anos} anos atendendo empresas do Paraná',
        tituloSemAnos: 'Atendendo empresas do Paraná',
        descricao:     'Um escritório de porte médio, por opção. Carteira limitada para que cada cliente continue tendo um contador com nome, telefone e responsabilidade sobre o resultado.',
      },
      proposito: {
        titulo: 'Começou com nove clientes e a mesma regra de hoje',
        paragrafos: [
          'A Vértice abriu em {anoFundacao}, em duas salas no centro de Londrina. A carteira inicial era quase toda do comércio da região, e o serviço era o que se esperava de um escritório na época: escrituração, guia e obrigação entregue.',
          'A mudança veio quando os clientes começaram a trazer perguntas que a guia não respondia. Se contratar mais um funcionário muda o meu anexo? Vale a pena manter essa linha de produto? Foi para responder isso que o relatório gerencial virou entrega padrão, e não serviço à parte.',
          'Hoje são pouco mais de duzentas empresas. O número cresce devagar de propósito: cada cliente tem um contador designado, e isso deixa de funcionar quando a carteira por profissional passa de certo ponto.',
        ],
        imagem:    'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=760&h=620&fit=crop&auto=format',
        imagemAlt: 'Escritório da Vértice Contabilidade no centro de Londrina',
      },
      pilaresDescricao:    'Não como quadro na parede — como critério para decidir o que aceitamos e o que recusamos.',
      trajetoriaDescricao: 'Os marcos que mudaram o que o escritório entrega.',
      equipe: {
        titulo:    'Quem responde pelo seu atendimento',
        descricao: 'Contadores com registro ativo no CRC-PR. O responsável pela sua empresa é apresentado na primeira reunião e não muda sem aviso.',
      },
      provaTitulo: 'Compromissos que valem para toda a carteira',
      cta: {
        titulo:    'Quer conhecer o escritório antes de decidir?',
        descricao: 'Agende uma visita ou uma conversa por vídeo com o contador que atenderia a sua empresa. Sem apresentação comercial no meio.',
      },
    },

    contato: {
      metaDescription: 'Fale com a Vértice Contabilidade em Londrina. Solicite proposta, tire dúvidas sobre troca de escritório ou abertura de empresa. Retorno em até um dia útil.',
      cabecalhoCtaTexto: 'Peça sua proposta',
      pageHeroDescricao: 'Solicite uma proposta sem compromisso para contabilidade, folha de pagamento ou abertura de empresa. Quem responde é contador, em até um dia útil.',
      localizacao: {
        titulo:    'Como chegar até o escritório',
        descricao: 'Centro de Londrina, com estacionamento no próprio edifício. Atendimento presencial com hora marcada.',
      },
      depoimentosDescricao: 'Empresários que escreveram por aqui e hoje são atendidos pelo escritório.',
      cta: {
        titulo:    'Prefere começar pelo diagnóstico?',
        descricao: 'Analisamos os seus últimos doze meses e mostramos o que encontramos, antes de qualquer proposta. Se não houver nada relevante para melhorar, dizemos isso também.',
        primTexto: 'Solicitar diagnóstico',
      },
    },

    servicos: {
      seo: {
        titulo:          'Serviços contábeis — {nome}',
        metaDescription: 'Contabilidade consultiva, gestão fiscal, departamento pessoal, abertura de empresas, BPO financeiro e planejamento tributário para empresas em Londrina e região.',
      },
      pageHero: {
        titulo:    'Contabilidade, fiscal, pessoal e financeiro no mesmo escritório',
        descricao: 'Seis frentes que funcionam juntas. Quem cuida da sua folha conversa com quem apura o seu imposto — e os dois falam com quem monta o seu relatório.',
      },
      abordagemDescricao: 'Cada atividade tem uma armadilha fiscal própria. Estes são os segmentos que o escritório atende com mais profundidade.',
      faqTitulo:          'Dúvidas sobre contratação',
      cta: {
        titulo:    'Não sabe de qual serviço precisa?',
        descricao: 'Descreva a situação da sua empresa em duas linhas. Respondemos dizendo o que faz sentido contratar — inclusive quando a resposta é nada por enquanto.',
        primTexto: 'Descrever minha situação',
      },
    },

    blog: {
      metaDescription: 'Artigos sobre regime tributário, fluxo de caixa, folha de pagamento e retirada de sócios, escritos pelos contadores da Vértice sem jargão e sem promessa milagrosa.',
      pageHero: {
        titulo:    'Contabilidade explicada em português',
        descricao: "Textos escritos pelos contadores do escritório, com a conta feita e a fonte da regra. Quando a resposta é 'depende', o texto diz de que depende.",
      },
      cta: {
        titulo:    'Tem uma dúvida que nenhum texto respondeu?',
        descricao: 'Mande a pergunta. Se ela for útil para outras empresas, vira artigo — e você recebe a resposta antes da publicação.',
      },
    },

    /* Página pilar (guia) do layout — na demonstração, /contabilidade-consultiva */
    pilar: {
      nome:      'Contabilidade Consultiva',
      descricao: 'O que é contabilidade consultiva, como funciona a rotina mensal e o que muda em relação à contabilidade apenas obrigatória.',
      seo: {
        titulo:          'Contabilidade Consultiva em Londrina — {nome}',
        metaDescription: 'O que é contabilidade consultiva na prática: relatório gerencial mensal, revisão anual de regime tributário e contador responsável com contato direto. Veja como funciona.',
      },
      hero: {
        titulo:  'Contabilidade consultiva: o que é, o que entrega e para quem compensa',
        lead:    'A diferença entre entregar a obrigação e ajudar a decidir. Este guia reúne o que a Vértice faz, como funciona o mês a mês e o que muda no bolso de quem contrata.',
        ctaPrim: { texto: 'Solicitar diagnóstico', href: '/tema-03/contato' },
      },
      /* Corpo editorial: cada seção = H2 + parágrafos + lista opcional */
      corpo: [
        {
          titulo: 'A obrigação é o piso, não o serviço',
          paragrafos: [
            'Todo escritório de contabilidade entrega guia no prazo e transmite obrigação acessória. Isso não diferencia ninguém — é o mínimo para o CNPJ continuar regular. O que separa um escritório de outro é o que acontece com a informação depois que ela é apurada.',
            'Contabilidade consultiva é usar essa mesma escrituração para responder às perguntas que o dono da empresa faz de verdade: dá para contratar mais dois? posso aumentar a retirada? esse produto realmente dá lucro? qual regime me custa menos no ano que vem?',
          ],
        },
        {
          titulo: 'Os três números que entregamos todo mês',
          paragrafos: [
            'O relatório gerencial cabe em uma página e traz sempre os mesmos indicadores, para que a comparação entre meses signifique alguma coisa:',
          ],
          lista: [
            { destaque: 'Margem por linha de receita.', texto: 'Quanto sobra de cada origem de faturamento, depois do custo direto dela.' },
            { destaque: 'Ponto de equilíbrio.',         texto: 'Quanto a empresa precisa faturar no mês para não operar no vermelho.' },
            { destaque: 'Carga tributária efetiva.',    texto: 'Quanto por cento do que entrou virou imposto, considerando tudo — não só a guia principal.' },
          ],
        },
        {
          titulo: 'Quando a consultiva não compensa',
          paragrafos: [
            'Vale dizer o contrário também. Empresa que fatura pouco, tem uma linha só de receita e nenhum funcionário costuma não extrair valor de relatório gerencial — para ela, o que resolve é escrituração correta e prazo cumprido, e é isso que recomendamos.',
            'O serviço passa a fazer diferença quando existe mais de uma decisão em aberto por trimestre: mix de produto, contratação, investimento, retirada, mudança de regime.',
          ],
        },
      ],
      etapas: {
        titulo:    'Como funciona, do primeiro contato ao fechamento do ano',
        descricao: 'Cinco etapas, com prazo definido em cada uma. Nenhuma delas depende de o cliente cobrar.',
        itens: [
          { n: '01', titulo: 'Diagnóstico de entrada',    corpo: 'Levantamos doze meses de faturamento, folha e apuração. Antes de propor qualquer coisa, mostramos onde a empresa está pagando a mais e por quê.' },
          { n: '02', titulo: 'Transição sem interrupção', corpo: 'Assumimos a escrituração a partir da competência seguinte. Nenhuma entrega fica descoberta durante a troca — nem no fiscal, nem na folha.' },
          { n: '03', titulo: 'Rotina mensal',             corpo: 'Documento até o dia 5, fechamento e relatório gerencial até o quinto dia útil, guias com cinco dias de folga sobre o vencimento.' },
          { n: '04', titulo: 'Revisão trimestral',        corpo: 'Uma hora com o contador responsável para ler o que os números mostraram e decidir o que muda no trimestre.' },
          { n: '05', titulo: 'Fechamento do exercício',   corpo: 'Balanço, recálculo dos três regimes e definição do enquadramento do ano seguinte, sempre antes de novembro.' },
        ],
      },
      servicos: {
        titulo:    'Os serviços que compõem o acompanhamento',
        descricao: 'A consultiva se apoia nas frentes obrigatórias. Não existe relatório confiável sem escrituração correta embaixo.',
      },
      abordagem: {
        titulo:    'Setores em que a consultiva muda mais o resultado',
        descricao: 'Onde a margem varia muito entre linhas de receita, ou onde a folha define o enquadramento, o ganho aparece rápido.',
      },
      provaTitulo:          'O que está incluído sem custo adicional',
      depoimentosTitulo:    'Empresas que já passaram por essa transição',
      faqTitulo:            'Perguntas frequentes sobre o acompanhamento',
      localizacaoDescricao: 'Reuniões trimestrais no escritório ou por vídeo, conforme a preferência do cliente.',
      cta: {
        titulo:    'Comece pelo diagnóstico, não pelo contrato',
        descricao: 'Analisamos os seus últimos doze meses e mostramos o que encontramos. Se não houver nada relevante para melhorar, dizemos isso também.',
        primTexto: 'Solicitar diagnóstico',
      },
    },

    /* Página de cada serviço (components/paginas/ServicoDetalheT3.astro) */
    servico: {
      heroCtaPrimTexto: 'Solicitar proposta',
      /* Quadro escuro da coluna lateral */
      lateral: {
        titulo:     'Quer um valor para o seu caso?',
        descricao:  'A proposta é montada sobre o seu volume real de notas, funcionários e regime — não sobre tabela fechada.',
        botaoTexto: 'Solicitar proposta',
        botaoHref:  '/tema-03/contato',
      },
      outrosTitulo:         'Outros serviços do escritório',
      localizacaoDescricao: 'Atendimento presencial com hora marcada e atendimento remoto para empresas de fora de Londrina.',
      ctaDescricao:         'Uma conversa de trinta minutos costuma bastar para dizer se o serviço resolve o seu problema — e quanto custa.',
    },

    /* Artigo do blog (components/paginas/PostDetalheT3.astro) */
    post: {
      cta: {
        titulo:    'Quer essa conta feita para a sua empresa?',
        descricao: 'O artigo explica a regra. A aplicação depende do seu faturamento, da sua folha e do seu mix de receita — e isso a gente calcula com você.',
        primTexto: 'Solicitar análise',
      },
    },
  },

  /* ─────────────────────────────────────────────────────────────────
     Campos do §6.2 do MD — preenchidos pelo cliente, sem texto padrão.
     Aqui estão PREENCHIDOS COM EXEMPLO porque este é o tema de
     referência. Em site real, campo vazio bloqueia a publicação.
     ───────────────────────────────────────────────────────────────── */
  legal: {
    exemplo: true,
    versaoPolitica: '1.0',
    atualizadaEm:   '2026-08-15',

    controlador: {
      razaoSocial: 'Vértice Serviços Contábeis Ltda.',
      cnpj:        '00.000.000/0001-00',
      endereco:    'Rua Exemplo, 100 — Conjunto 1204, Centro, Londrina — PR, CEP 00000-000',
    },

    encarregado: {
      nomeado: false,
      canal:   'privacidade@vertice.example',
      observacao: 'Agente de pequeno porte — canal de atendimento ao titular em vez de encarregado nomeado, conforme Resolução CD/ANPD nº 2/2022.',
    },

    canalTitular: 'privacidade@vertice.example · (43) 0000-0000, de segunda a sexta, das 8h às 18h',

    basesLegais: [
      { finalidade: 'Execução do contrato de serviços contábeis',            base: 'Execução de contrato (art. 7º, V)' },
      { finalidade: 'Escrituração e entrega de obrigações acessórias',       base: 'Cumprimento de obrigação legal (art. 7º, II)' },
      { finalidade: 'Resposta a formulário de contato do site',              base: 'Procedimentos preliminares de contrato (art. 7º, V)' },
      { finalidade: 'Medição de audiência do site',                          base: 'Consentimento (art. 7º, I)' },
      { finalidade: 'Comunicação de novidades e conteúdo do blog',           base: 'Consentimento (art. 7º, I)' },
    ],

    retencao: [
      { finalidade: 'Documentos contábeis e fiscais',        prazo: '5 anos após o encerramento do exercício, por exigência fiscal' },
      { finalidade: 'Documentos trabalhistas e de folha',    prazo: '30 anos, conforme prazo previdenciário' },
      { finalidade: 'Contato enviado pelo formulário do site', prazo: '24 meses a partir do último contato' },
      { finalidade: 'Registro de consentimento de cookies',  prazo: '5 anos a partir do registro' },
      { finalidade: 'Dados de audiência do site',            prazo: '14 meses' },
    ],

    compartilhamento: [
      { destinatario: 'Receita Federal, Secretarias de Fazenda e prefeituras', finalidade: 'Entrega de declarações e obrigações acessórias' },
      { destinatario: 'Caixa Econômica Federal e eSocial',                     finalidade: 'Obrigações de folha e FGTS' },
      { destinatario: 'Provedor de hospedagem do site',                        finalidade: 'Armazenamento das páginas e dos formulários' },
      { destinatario: 'Ferramenta de medição de audiência',                    finalidade: 'Estatística de acesso, apenas com consentimento' },
    ],

    transferenciaInternacional: 'Há transferência internacional. A ferramenta de medição de audiência e o serviço de e-mail transacional têm servidores nos Estados Unidos. A transferência ocorre com base em cláusulas contratuais padrão do fornecedor e alcança apenas dados de navegação e o endereço de e-mail informado no formulário. Nenhum documento contábil, fiscal ou trabalhista sai do território nacional.',

    cookies: [
      { categoria: 'Necessários', finalidade: 'Manter a sessão, lembrar a escolha do banner de cookies e proteger o formulário contra envio automatizado.', retencao: '12 meses', base: 'Legítimo interesse', compartilhamento: 'Nenhum' },
      { categoria: 'Analíticos',  finalidade: 'Contar visitas, medir quais páginas são lidas e de onde vem o acesso.', retencao: '14 meses', base: 'Consentimento', compartilhamento: 'Ferramenta de medição de audiência' },
      { categoria: 'Marketing',   finalidade: 'Medir o resultado de anúncios e evitar repetir o mesmo anúncio para quem já é cliente.', retencao: '6 meses', base: 'Consentimento', compartilhamento: 'Plataformas de anúncio contratadas' },
      { categoria: 'Funcionais',  finalidade: 'Guardar preferências de exibição, como conteúdo já lido no blog.', retencao: '6 meses', base: 'Consentimento', compartilhamento: 'Nenhum' },
    ],

    formularios: [
      { nome: 'Formulário de contato', campos: 'Nome, e-mail, telefone, assunto e mensagem', finalidade: 'Responder à solicitação e, se houver interesse, apresentar proposta' },
      { nome: 'Solicitação de proposta', campos: 'Nome, e-mail, telefone, empresa, regime tributário atual e número de funcionários', finalidade: 'Dimensionar o serviço e calcular o valor da proposta' },
    ],

    medicao: [
      { ferramenta: 'Medição de audiência do site', dado: 'Páginas visitadas, origem do acesso e tipo de dispositivo. Sem coleta de IP completo.' },
    ],

    /* Termos de Uso (obrigatório) — lido por <ConteudoLegal documento="termos">.
       Campo vazio bloqueia a publicação, igual aos campos da política. */
    termos: {
      naoSubstitui:  'O conteúdo deste site tem finalidade informativa e não substitui parecer contábil, fiscal ou jurídico sobre um caso concreto. A prestação de serviços é regida pelo contrato firmado com cada cliente, que prevalece em caso de divergência com estes termos.',
      foro:          { cidade: 'Londrina', uf: 'PR' },
      vigenciaDesde: '2026-08-15',
    },
  },

  // Site novo nasce com o registro de consentimento LGPD ligado — a propria
  // tela (Privacidade > Banner de cookies) diz "Mantenha ligado", mas
  // nenhum template preenchia isso e todo cliente novo nascia sem provar
  // consentimento nenhum (correção anterior revisto, correção anterior). Continua sendo campo opcional — o painel pode
  // desligar se o cliente pedir.
  cookieBanner: { registroConsentimento: true },
}
