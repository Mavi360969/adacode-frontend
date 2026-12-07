import React, { useState, useEffect, useCallback, useRef } from 'react';
import api from './services/api';
import {
  lerJsonSeguro,
  lerStringSegura,
  removerItemSeguro,
  salvarJsonSeguro,
  salvarStringSegura,
} from './utils/storage';
import './App.css';

// ============================================================================
// FOTOS LIVRES DE DIREITOS AUTORAIS (UNSPLASH) PARA PERFIS DE EXEMPLO
// ============================================================================
const FOTOS_MEMBRAS = {
  camila:
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
  mariana:
    'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80',
  juliana:
    'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=400&q=80',
  renata:
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
  beatriz:
    'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=400&q=80',
};

const TEXTOS_PADRAO = {
  eyebrowCapa: 'REDE DE MULHERES EM TECNOLOGIA · ODS 5',
  tituloCapaParte1: 'Sua próxima porta ',
  tituloCapaDestaque: 'já tem alguém',
  tituloCapaParte2: ' segurando ela aberta.',
  subtituloCapa:
    'A AdaCode conecta mulheres que já atuam em tecnologia, estudantes de programação e profissionais em transição de carreira a vagas com equidade, workshops práticos e troca real de experiências.',
  citacaoFinalParte1: '“Mentoras falam com você. Madrinhas falam ',
  citacaoFinalDestaque: 'sobre você',
  citacaoFinalParte2: ' nas salas onde as decisões são tomadas.”',
  rodapeDescricao:
    'Rede de mulheres em tecnologia e liderança. Inspirada em Ada Lovelace e construída para apoiar trajetórias reais na área tech.',
};

const VAGAS_EXEMPLO = [
  {
    id: 'ex-1',
    titulo: 'Estágio em Desenvolvimento Web (Java & React)',
    empresa: 'Nubora Pagamentos',
    localizacao: 'São Paulo, SP',
    modeloTrabalho: 'Híbrido',
    senioridade: 'Estágio / Transição',
    area: 'Desenvolvimento',
    salarioNumerico: 2200,
    faixaSalarial: 'R$ 2.000 – R$ 2.400',
    descricao:
      'Para estudantes de cursos técnicos ou graduação em TI que buscam a primeira experiência prática acompanhada por engenheiras do time.',
  },
  {
    id: 'ex-2',
    titulo: 'Desenvolvedora Backend Júnior (Spring Boot)',
    empresa: 'Ateliê Digital',
    localizacao: 'Remoto (Brasil)',
    modeloTrabalho: 'Remoto',
    senioridade: 'Júnior',
    area: 'Desenvolvimento',
    salarioNumerico: 4200,
    faixaSalarial: 'R$ 3.800 – R$ 4.600',
    descricao:
      'Atuação em APIs REST, bancos relacionais e testes automatizados. Aberta a profissionais em transição de carreira.',
  },
  {
    id: 'ex-3',
    titulo: 'Analista de Segurança da Informação Júnior',
    empresa: 'Bastião Segurança',
    localizacao: 'Porto Alegre, RS',
    modeloTrabalho: 'Híbrido',
    senioridade: 'Júnior',
    area: 'Segurança',
    salarioNumerico: 4800,
    faixaSalarial: 'R$ 4.500 – R$ 5.200',
    descricao:
      'Monitoramento de alertas, resposta a incidentes e suporte em certificações iniciais desde o primeiro mês.',
  },
  {
    id: 'ex-4',
    titulo: 'Analista de Dados Pleno',
    empresa: 'Saúde Aberta',
    localizacao: 'Recife, PE',
    modeloTrabalho: 'Híbrido',
    senioridade: 'Pleno',
    area: 'Dados',
    salarioNumerico: 7800,
    faixaSalarial: 'R$ 7.000 – R$ 8.500',
    descricao:
      'Construção de indicadores para atenção primária em saúde pública com SQL, Python e painéis analíticos.',
  },
];

const WORKSHOPS_EXEMPLO = [
  {
    id: 'ws-1',
    titulo: 'Primeiros passos na tecnologia: portfólio e transição de carreira',
    palestrante: 'Aline Santos',
    dataInicio: '2026-12-08T19:00:00',
    formato: 'Online',
    descricao:
      'Como estruturar projetos de estudo no GitHub e contar sua trajetória anterior durante processos seletivos.',
  },
  {
    id: 'ws-2',
    titulo: 'Negociação salarial e leitura de propostas na área tech',
    palestrante: 'Renata Okafor',
    dataInicio: '2026-12-12T19:30:00',
    formato: 'Online',
    descricao:
      'Como pesquisar faixas reais de mercado, comparar CLT e PJ e negociar sua primeira promoção.',
  },
  {
    id: 'ws-3',
    titulo: 'Arquitetura de sistemas e entrevistas técnicas na prática',
    palestrante: 'Juliana Prado',
    dataInicio: '2026-12-18T10:00:00',
    formato: 'Presencial',
    descricao:
      'Simulado prático de desenho de APIs e resolução de problemas reais em grupo.',
  },
];

const PROGRAMAS_EXEMPLO = [
  {
    id: 'ap-1',
    empresa: 'ADACODE & PARCEIRAS',
    titulo: 'Porta de Entrada Tech (Transição & Estudos)',
    descricao:
      'Acompanhamento para estudantes de programação, desempregadas e mulheres migrando de outras áreas.',
    prazo: '20 de dezembro de 2026',
  },
  {
    id: 'ap-2',
    empresa: 'NUBORA PAGAMENTOS',
    titulo: 'Rumo à Liderança Técnica',
    descricao:
      'Executivas sêniores acompanham projetos estratégicos e defendem promoções de mulheres no time.',
    prazo: '28 de dezembro de 2026',
  },
];

const MEMBRAS_EXEMPLO = [
  {
    id: 'mem-1',
    nomeCompleto: 'Camila Ferreira',
    fotoPerfil: FOTOS_MEMBRAS.camila,
    momentoCarreira: 'Estudando programação / Curso',
    tituloProfissional: 'Estudante de Desenvolvimento Full Stack',
    area: 'Análise e Desenvolvimento de Sistemas',
    cidade: 'São Paulo, SP',
    conexoesBase: 18,
    bio: 'Migrando da área administrativa para tecnologia. Estudando lógica, Java, Spring Boot e React.',
    formacao: 'Curso Intensivo de Programação e IA · FATEC ADS',
    habilidades: 'Java, Spring Boot, ReactJS, MySQL, Git',
  },
  {
    id: 'mem-2',
    nomeCompleto: 'Mariana Souza',
    fotoPerfil: FOTOS_MEMBRAS.mariana,
    momentoCarreira: 'Em transição de carreira (outra área)',
    tituloProfissional: 'Analista de Dados em formação · Ex-professora',
    area: 'Dados',
    cidade: 'Curitiba, PR',
    conexoesBase: 34,
    bio: 'Trazendo didática e análise crítica da sala de aula para o mundo de dados.',
    formacao: 'Licenciatura · Formação em Análise de Dados',
    habilidades: 'Python, SQL, Power BI, Estatística',
  },
  {
    id: 'mem-3',
    nomeCompleto: 'Juliana Prado',
    fotoPerfil: FOTOS_MEMBRAS.juliana,
    momentoCarreira: 'Atuando na área tech',
    tituloProfissional: 'Engenheira de Software Sênior',
    area: 'Desenvolvimento',
    cidade: 'Belo Horizonte, MG',
    conexoesBase: 92,
    bio: 'Gosto de ajudar quem está começando a destravar medo de entrevista técnica.',
    formacao: 'Ciência da Computação',
    habilidades: 'Arquitetura, APIs, Cloud, Testes',
  },
  {
    id: 'mem-4',
    nomeCompleto: 'Renata Okafor',
    fotoPerfil: FOTOS_MEMBRAS.renata,
    momentoCarreira: 'Liderança na área tech',
    tituloProfissional: 'Gerente de Engenharia',
    area: 'Desenvolvimento',
    cidade: 'São Paulo, SP',
    conexoesBase: 145,
    bio: 'Defendendo processos seletivos transparentes e ambientes seguros para mulheres.',
    formacao: 'Sistemas de Informação',
    habilidades: 'Gestão Técnica, Carreira, Liderança',
  },
  {
    id: 'mem-5',
    nomeCompleto: 'Beatriz Almeida',
    fotoPerfil: FOTOS_MEMBRAS.beatriz,
    momentoCarreira: 'Atuando na área tech',
    tituloProfissional: 'Analista de Cibersegurança & Prevenção a Fraudes',
    area: 'Segurança',
    cidade: 'São Paulo, SP',
    conexoesBase: 61,
    bio: 'Apaixonada por investigação digital, análise de risco e construção de defesas mais humanas e eficientes.',
    formacao: 'Segurança da Informação · Análise de Risco',
    habilidades: 'Python, Análise de Risco, Investigação, SQL',
  },
];

const TOPICOS_FORUM_INICIAIS = [
  {
    id: 'post-1',
    autora: 'Juliana Prado',
    autoraId: 'mem-3',
    fotoAutora: FOTOS_MEMBRAS.juliana,
    tagMomento: 'Atuando na área tech',
    categoria: 'Vivências na Área',
    titulo: 'Já aconteceu de vocês darem uma solução na reunião e só ouvirem quando um colega repetiu?',
    conteudo:
      'Essa semana passei exatamente por isso numa reunião de arquitetura. É cansativo ter que provar o dobro da capacidade técnica o tempo todo. Como vocês lidam no dia a dia sem perder a firmeza e continuando a crescer?',
    curtidas: 32,
    curtidoPorMim: false,
    comentarios: [
      {
        id: 'c-1',
        autora: 'Renata Okafor',
        autoraId: 'mem-4',
        texto:
          'Eu costumo registrar a proposta por escrito no chat da reunião ou na ata logo após falar. Quando alguém repete, digo: "Obrigada por reforçar o ponto que trouxe mais cedo". Isso consolida a autoria com elegância.',
        curtidas: 11,
        curtidoPorMim: false,
        respostas: [
          {
            id: 'r-1',
            autora: 'Beatriz Almeida',
            autoraId: 'mem-5',
            texto: 'Anotado! Deixar o registro escrito também ajuda a documentar decisões técnicas.',
          },
        ],
      },
    ],
  },
  {
    id: 'post-2',
    autora: 'Mariana Souza',
    autoraId: 'mem-2',
    fotoAutora: FOTOS_MEMBRAS.mariana,
    tagMomento: 'Transição de carreira',
    categoria: 'Transição de Carreira',
    titulo: 'Síndrome da impostora na hora de aplicar pra vaga Júnior: quando vocês se sentiram "prontas"?',
    conteudo:
      'Vejo vagas pedindo uma lista enorme de ferramentas para nível júnior e às vezes hesito antes de enviar o currículo, mesmo sabendo a base. Como vocês superaram essa insegurança e transformaram experiências anteriores em diferencial?',
    curtidas: 27,
    curtidoPorMim: false,
    comentarios: [
      {
        id: 'c-2',
        autora: 'Camila Ferreira',
        autoraId: 'mem-1',
        texto:
          'Comecei a aplicar mesmo cumprindo cerca de 60% dos requisitos, porque a descrição costuma listar o cenário ideal. E minha experiência anterior em atendimento e organização contou muito!',
        curtidas: 8,
        curtidoPorMim: false,
        respostas: [],
      },
    ],
  },
  {
    id: 'post-3',
    autora: 'Renata Okafor',
    autoraId: 'mem-4',
    fotoAutora: FOTOS_MEMBRAS.renata,
    tagMomento: 'Liderança na área tech',
    categoria: 'Equidade & Carreira',
    titulo: 'Como construir redes de apoio reais que indiquem mulheres em vagas e projetos?',
    conteudo:
      'Muitas oportunidades nascem de indicações e conversas de bastidor. Quando uma mulher entra numa empresa ou projeto, como ela pode puxar outras mulheres junto com responsabilidade e mérito?',
    curtidas: 39,
    curtidoPorMim: false,
    comentarios: [
      {
        id: 'c-3',
        autora: 'Beatriz Almeida',
        autoraId: 'mem-5',
        texto:
          'Sempre que abrem vagas ou grupos de estudo, compartilho com colegas que conheço o trabalho de perto e reviso currículos/portfólios com carinho.',
        curtidas: 9,
        curtidoPorMim: false,
        respostas: [],
      },
    ],
  },
  {
    id: 'post-4',
    autora: 'Camila Ferreira',
    autoraId: 'mem-1',
    fotoAutora: FOTOS_MEMBRAS.camila,
    tagMomento: 'Estudando programação',
    categoria: 'Dicas & Estudos',
    titulo: 'Como manter constância nos estudos sem se cobrar ao ponto de travar?',
    conteudo:
      'Tem dias em que o estudo rende muito e outros em que a mente pesa. O que tem ajudado vocês a manter ritmo saudável, construir projetos reais e celebrar pequenos avanços?',
    curtidas: 24,
    curtidoPorMim: false,
    comentarios: [],
  },
];

// Validação de senha forte
const validarSenhaForte = (senha) => {
  if (senha.length < 8) return 'A senha deve ter pelo menos 8 caracteres.';
  if (!/[A-Z]/.test(senha)) return 'Inclua pelo menos uma letra maiúscula.';
  if (!/[a-z]/.test(senha)) return 'Inclua pelo menos uma letra minúscula.';
  if (!/[0-9]/.test(senha)) return 'Inclua pelo menos um número.';
  if (!/[^A-Za-z0-9]/.test(senha)) return 'Inclua pelo menos um caractere especial (ex: @, #, !).';
  return null;
};

function App() {
  // Mantém a página atual mesmo após recarregar
  const [abaAtiva, setAbaAtiva] = useState(
    () => lerStringSegura('adacode_aba_ativa', 'inicio')
  );

  // Imagem da Ada Lovelace
  const [imagemAda, setImagemAda] = useState(
    () => lerStringSegura('adacode_img_ada')
  );
  const inputImgAdaRef = useRef(null);

  // Textos editáveis do site
  const [textosSite, setTextosSite] = useState(() => {
    const salvos = lerJsonSeguro('adacode_textos', TEXTOS_PADRAO);
    return typeof salvos === 'object' && !Array.isArray(salvos)
      ? { ...TEXTOS_PADRAO, ...salvos }
      : TEXTOS_PADRAO;
  });

  // Edição contextual exclusiva da Admin
  const [modoEdicaoAdmin, setModoEdicaoAdmin] = useState(false);
  const [editandoTextoCapa, setEditandoTextoCapa] = useState(false);
  const [criandoVagaInline, setCriandoVagaInline] = useState(false);
  const [criandoWorkshopInline, setCriandoWorkshopInline] = useState(false);
  const [criandoProgramaInline, setCriandoProgramaInline] = useState(false);

  // Filtros das Vagas
  const [filtroArea, setFiltroArea] = useState('Todas');
  const [filtroModalidade, setFiltroModalidade] = useState('Todas');
  const [filtroSalario, setFiltroSalario] = useState('Todos');

  // Fórum
  const [topicos, setTopicos] = useState(() => {
    const salvos = lerJsonSeguro('adacode_forum', TOPICOS_FORUM_INICIAIS);
    return Array.isArray(salvos) ? salvos : TOPICOS_FORUM_INICIAIS;
  });
  const [filtroCategoriaForum, setFiltroCategoriaForum] = useState('Todas');
  const [compositorAberto, setCompositorAberto] = useState(false);
  const [novoTopico, setNovoTopico] = useState({
    temaSelecionado: 'Vivências na Área',
    temaPersonalizado: '',
    titulo: '',
    conteudo: '',
  });
  const [respostasRascunho, setRespostasRascunho] = useState({});
  const [respostaComentarioAberta, setRespostaComentarioAberta] = useState({});
  const [textoRespostaComentario, setTextoRespostaComentario] = useState({});

  // Calendário real navegável (mês e ano)
  const hoje = new Date();
  const [anoCalendario, setAnoCalendario] = useState(hoje.getFullYear());
  const [mesCalendario, setMesCalendario] = useState(hoje.getMonth()); // 0..11

  // Sessão da usuária
  const [usuariaLogada, setUsuariaLogada] = useState(() => {
    const salva = lerJsonSeguro('adacode_user', null);
    return salva && typeof salva === 'object' && !Array.isArray(salva) ? salva : null;
  });

  const isAdmin = usuariaLogada?.papel === 'ADMIN';

  // Dados privados da usuária conectada (notificações, conexões, vagas, workshops, programas, DMs)
  const [dadosUsuaria, setDadosUsuaria] = useState(() => {
    const padrao = {
      vagas: [],
      workshops: [],
      programas: [],
      conexoes: [],
      solicitacoesEnviadas: [],
      solicitacoesRecebidas: [],
      notificacoes: [],
      dms: {},
    };
    const salvos = lerJsonSeguro('adacode_dados_usuaria', padrao);
    return salvos && typeof salvos === 'object' && !Array.isArray(salvos)
      ? { ...padrao, ...salvos }
      : padrao;
  });

  // Notificações & Chat por busca de conexão
  const [sininhoAberto, setSininhoAberto] = useState(false);
  const [chatDockAberto, setChatDockAberto] = useState(false);
  const [chatMinimizado, setChatMinimizado] = useState(false);
  const [buscaConexaoNome, setBuscaConexaoNome] = useState('');
  const [conexaoSelecionadaChat, setConexaoSelecionadaChat] = useState(null);
  const [textoDm, setTextoDm] = useState('');

  // Dados da API + extras Admin
  const [vagasApi, setVagasApi] = useState([]);
  const [usuariasApi, setUsuariasApi] = useState([]);
  const [vagasExtrasAdmin, setVagasExtrasAdmin] = useState([]);
  const [workshopsExtrasAdmin, setWorkshopsExtrasAdmin] = useState([]);
  const [programasExtrasAdmin, setProgramasExtrasAdmin] = useState([]);

  // Visita ao perfil de outra membra
  const [perfilVisitado, setPerfilVisitado] = useState(null);

  // Auth (apenas email + criar senha + confirmar senha no cadastro)
  const [modoAuth, setModoAuth] = useState('cadastro');
  const [formAuth, setFormAuth] = useState({
    email: '',
    senha: '',
    confirmarSenha: '',
  });
  const [authMensagem, setAuthMensagem] = useState(null);
  const [authCarregando, setAuthCarregando] = useState(false);

  // Edição do próprio perfil
  const [secaoEditando, setSecaoEditando] = useState(null);
  const [perfilForm, setPerfilForm] = useState(usuariaLogada || {});
  const inputAvatarRef = useRef(null);
  const inputCapaRef = useRef(null);

  // Formulários contextuais da Admin
  const [novaVagaAdmin, setNovaVagaAdmin] = useState({
    titulo: '',
    empresa: '',
    localizacao: '',
    modeloTrabalho: 'Remoto',
    senioridade: 'Júnior',
    area: 'Desenvolvimento',
    faixaSalarial: '',
    descricao: '',
  });
  const [novoWorkshopAdmin, setNovoWorkshopAdmin] = useState({
    titulo: '',
    palestrante: '',
    dataInicio: '2026-12-22T19:00:00',
    formato: 'Online',
    descricao: '',
  });
  const [novoProgramaAdmin, setNovoProgramaAdmin] = useState({
    empresa: '',
    titulo: '',
    prazo: '30 de dezembro de 2026',
    descricao: '',
  });

  // ============================================================================
  // SINCRONIZAÇÃO COM BANCO DE DADOS (API) + PERSISTÊNCIA LOCAL
  // ============================================================================
  const persistirNoBanco = async (rota, payload) => {
    try {
      await api.put(rota, payload);
    } catch (err) {
      // Caso a rota específica ainda não exista no backend, mantém estado salvo localmente
    }
  };

  const adicionarNotificacao = useCallback(
    (texto) => {
      if (!usuariaLogada) return;
      const nova = {
        id: `notif-${Date.now()}-${Math.random()}`,
        texto,
        hora: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        lida: false,
      };
      setDadosUsuaria((prev) => ({
        ...prev,
        notificacoes: [nova, ...(prev.notificacoes || [])],
      }));
    },
    [usuariaLogada]
  );

  const carregarDadosApi = useCallback(async () => {
    const [resVagas, resUsuarias] = await Promise.allSettled([
      api.get('/vagas'),
      api.get('/usuarias'),
    ]);
    if (
      resVagas.status === 'fulfilled' &&
      Array.isArray(resVagas.value?.data)
    ) {
      setVagasApi(resVagas.value.data);
    }
    if (
      resUsuarias.status === 'fulfilled' &&
      Array.isArray(resUsuarias.value?.data)
    ) {
      setUsuariasApi(resUsuarias.value.data);
    }
  }, []);

  useEffect(() => {
    carregarDadosApi();
  }, [carregarDadosApi]);

  useEffect(() => {
    if (!usuariaLogada) return;

    let ativo = true;
    api
      .get('/usuarias/me')
      .then((resposta) => {
        if (ativo && resposta.data?.id) {
          setUsuariaLogada(resposta.data);
        }
      })
      .catch(() => {
        if (ativo) setUsuariaLogada(null);
      });

    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    salvarStringSegura('adacode_aba_ativa', abaAtiva);
  }, [abaAtiva]);

  useEffect(() => {
    salvarJsonSeguro('adacode_textos', textosSite);
    persistirNoBanco('/configuracoes/site', textosSite);
  }, [textosSite]);

  useEffect(() => {
    if (imagemAda) {
      salvarStringSegura('adacode_img_ada', imagemAda);
      persistirNoBanco('/configuracoes/imagem-ada', { imagemAda });
    }
  }, [imagemAda]);

  useEffect(() => {
    salvarJsonSeguro('adacode_forum', topicos);
    persistirNoBanco('/forum/sincronizar', { topicos });
  }, [topicos]);

  useEffect(() => {
    if (usuariaLogada) {
      salvarJsonSeguro('adacode_user', usuariaLogada);
      salvarJsonSeguro('adacode_dados_usuaria', dadosUsuaria);
      setPerfilForm(usuariaLogada);
      if (usuariaLogada.id) {
        persistirNoBanco(`/usuarias/${usuariaLogada.id}/estado`, {
          perfil: usuariaLogada,
          dados: dadosUsuaria,
        });
      }
    } else {
      removerItemSeguro('adacode_user');
      setModoEdicaoAdmin(false);
      setChatDockAberto(false);
      setSininhoAberto(false);
    }
  }, [usuariaLogada, dadosUsuaria]);

  const todasVagas = [...vagasExtrasAdmin, ...vagasApi, ...VAGAS_EXEMPLO];
  const todosWorkshops = [...workshopsExtrasAdmin, ...WORKSHOPS_EXEMPLO];
  const todosProgramas = [...programasExtrasAdmin, ...PROGRAMAS_EXEMPLO];

  const todasMembras = [...usuariasApi, ...MEMBRAS_EXEMPLO].filter(
    (m) => m.email?.toLowerCase() !== usuariaLogada?.email?.toLowerCase()
  );

  const extrairValorSalario = (vaga) => {
    if (vaga.salarioNumerico) return vaga.salarioNumerico;
    if (!vaga.faixaSalarial) return 0;
    const match = vaga.faixaSalarial.replace(/\./g, '').match(/\d+/);
    return match ? parseInt(match[0], 10) : 0;
  };

  const vagasFiltradas = todasVagas.filter((v) => {
    const passaArea =
      filtroArea === 'Todas' || v.area?.toLowerCase() === filtroArea.toLowerCase();
    const passaModalidade =
      filtroModalidade === 'Todas' ||
      v.modeloTrabalho?.toLowerCase() === filtroModalidade.toLowerCase();

    const valor = extrairValorSalario(v);
    let passaSalario = true;
    if (filtroSalario === 'ate2500') passaSalario = valor > 0 && valor <= 2500;
    if (filtroSalario === '2500a5000') passaSalario = valor > 2500 && valor <= 5000;
    if (filtroSalario === '5000a9000') passaSalario = valor > 5000 && valor <= 9000;
    if (filtroSalario === '9000a15000') passaSalario = valor > 9000 && valor <= 15000;
    if (filtroSalario === 'acima15000') passaSalario = valor > 15000;

    return passaArea && passaModalidade && passaSalario;
  });

  const categoriasDisponiveisForum = [
    'Todas',
    ...Array.from(new Set(topicos.map((t) => t.categoria))),
  ];

  const topicosFiltrados =
    filtroCategoriaForum === 'Todas'
      ? topicos
      : topicos.filter((t) => t.categoria === filtroCategoriaForum);

  const abrirPerfilDaAutora = (nomeOuId) => {
    if (
      usuariaLogada &&
      (usuariaLogada.nomeCompleto === nomeOuId || usuariaLogada.id === nomeOuId)
    ) {
      setAbaAtiva('perfil');
      return;
    }
    const encontrada = todasMembras.find(
      (m) => m.nomeCompleto === nomeOuId || m.id === nomeOuId
    );
    if (encontrada) {
      setPerfilVisitado(encontrada);
      setAbaAtiva('comunidade');
    }
  };

  // ============================================================================
  // INTERAÇÕES (Vagas, Workshops, Programas)
  // ============================================================================
  const exigirLoginOuAlternar = (categoria, item) => {
    if (!usuariaLogada) {
      setModoAuth('cadastro');
      setAuthMensagem({
        tipo: 'erro',
        texto: 'Entre ou crie sua conta para interagir e salvar no seu perfil.',
      });
      setAbaAtiva('auth');
      return;
    }

    setDadosUsuaria((prev) => {
      const listaAtual = prev[categoria] || [];
      const jaExiste = listaAtual.some((i) => i.id === item.id);
      if (jaExiste) {
        if (categoria === 'workshops') {
          adicionarNotificacao(
            `Inscrição cancelada no workshop "${item.titulo}" (removido do calendário).`
          );
        }
        return { ...prev, [categoria]: listaAtual.filter((i) => i.id !== item.id) };
      }

      if (categoria === 'workshops') {
        adicionarNotificacao(
          `Presença confirmada em "${item.titulo}"! Data e horário marcados no calendário.`
        );
      } else if (categoria === 'vagas') {
        adicionarNotificacao(`Candidatura registrada em "${item.titulo}" (${item.empresa}).`);
      }

      const itemComStatus =
        categoria === 'vagas'
          ? {
              ...item,
              etapaAtual: 1,
              dataCandidatura: new Date().toLocaleDateString('pt-BR'),
            }
          : item;
      return { ...prev, [categoria]: [...listaAtual, itemComStatus] };
    });
  };

  const avancarEtapaCandidaturaAdmin = (vagaId) => {
    if (!isAdmin) return;
    setDadosUsuaria((prev) => ({
      ...prev,
      vagas: prev.vagas.map((v) =>
        v.id === vagaId
          ? { ...v, etapaAtual: v.etapaAtual >= 4 ? 1 : (v.etapaAtual || 1) + 1 }
          : v
      ),
    }));
  };

  const estaInscrita = (categoria, id) =>
    (dadosUsuaria[categoria] || []).some((item) => item.id === id);

  // ============================================================================
  // CONEXÕES PERSISTENTES
  // ============================================================================
  const statusConexaoCom = (membraId) => {
    if (!usuariaLogada) return 'NENHUM';
    if ((dadosUsuaria.conexoes || []).some((c) => c.id === membraId)) return 'CONECTADA';
    if ((dadosUsuaria.solicitacoesEnviadas || []).some((s) => s.id === membraId)) return 'PENDENTE';
    if ((dadosUsuaria.solicitacoesRecebidas || []).some((r) => r.id === membraId)) return 'RECEBIDA';
    return 'NENHUM';
  };

  const handleSolicitarOuCancelarConexao = (membra) => {
    if (!usuariaLogada) {
      setModoAuth('cadastro');
      setAuthMensagem({
        tipo: 'erro',
        texto: 'Entre ou crie sua conta para enviar solicitações de conexão.',
      });
      setAbaAtiva('auth');
      return;
    }

    const status = statusConexaoCom(membra.id);
    if (status === 'CONECTADA') {
      setDadosUsuaria((prev) => ({
        ...prev,
        conexoes: (prev.conexoes || []).filter((c) => c.id !== membra.id),
      }));
      return;
    }

    if (status === 'PENDENTE') {
      setDadosUsuaria((prev) => ({
        ...prev,
        solicitacoesEnviadas: (prev.solicitacoesEnviadas || []).filter(
          (s) => s.id !== membra.id
        ),
      }));
      return;
    }

    setDadosUsuaria((prev) => ({
      ...prev,
      solicitacoesEnviadas: [...(prev.solicitacoesEnviadas || []), membra],
    }));
    adicionarNotificacao(`Solicitação de conexão enviada para ${membra.nomeCompleto}.`);
  };

  const aceitarSolicitacaoConexao = (membra) => {
    setDadosUsuaria((prev) => ({
      ...prev,
      solicitacoesRecebidas: (prev.solicitacoesRecebidas || []).filter((r) => r.id !== membra.id),
      conexoes: [...(prev.conexoes || []), membra],
    }));
    adicionarNotificacao(`Vocês agora estão conectadas: ${membra.nomeCompleto}.`);
  };

  const recusarSolicitacaoConexao = (membraId) => {
    setDadosUsuaria((prev) => ({
      ...prev,
      solicitacoesRecebidas: (prev.solicitacoesRecebidas || []).filter((r) => r.id !== membraId),
    }));
  };

  // ============================================================================
  // FÓRUM: POSTAGENS, COMENTÁRIOS, CURTIR COMENTÁRIO E RESPONDER COMENTÁRIO
  // ============================================================================
  const handleCriarTopicoForum = (e) => {
    e.preventDefault();
    if (!usuariaLogada) {
      setModoAuth('cadastro');
      setAuthMensagem({
        tipo: 'erro',
        texto: 'Entre ou crie sua conta para publicar no fórum.',
      });
      setAbaAtiva('auth');
      return;
    }
    if (!novoTopico.titulo.trim() || !novoTopico.conteudo.trim()) return;

    const categoriaFinal =
      novoTopico.temaSelecionado === 'OUTRO' && novoTopico.temaPersonalizado.trim()
        ? novoTopico.temaPersonalizado.trim()
        : novoTopico.temaSelecionado === 'OUTRO'
        ? 'Geral'
        : novoTopico.temaSelecionado;

    const criado = {
      id: `post-${Date.now()}`,
      autora: usuariaLogada.nomeCompleto || usuariaLogada.email.split('@')[0],
      autoraId: usuariaLogada.id,
      autoraEmail: usuariaLogada.email,
      fotoAutora: usuariaLogada.fotoPerfil || null,
      tagMomento: usuariaLogada.momentoCarreira || 'Membra AdaCode',
      categoria: categoriaFinal,
      titulo: novoTopico.titulo.trim(),
      conteudo: novoTopico.conteudo.trim(),
      curtidas: 1,
      curtidoPorMim: true,
      comentarios: [],
    };

    setTopicos((prev) => [criado, ...prev]);
    adicionarNotificacao(`Você publicou "${criado.titulo}" na comunidade.`);
    setNovoTopico({
      temaSelecionado: 'Vivências na Área',
      temaPersonalizado: '',
      titulo: '',
      conteudo: '',
    });
    setCompositorAberto(false);
  };

  const handleExcluirTopico = (topicoId) => {
    setTopicos((prev) => prev.filter((t) => t.id !== topicoId));
  };

  const handleCurtirTopico = (id) => {
    setTopicos((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const vaiCurtir = !t.curtidoPorMim;
        if (vaiCurtir) adicionarNotificacao(`Você curtiu "${t.titulo}".`);
        return {
          ...t,
          curtidoPorMim: vaiCurtir,
          curtidas: vaiCurtir ? t.curtidas + 1 : Math.max(0, t.curtidas - 1),
        };
      })
    );
  };

  const handleComentarTopico = (e, topicoId) => {
    e.preventDefault();
    if (!usuariaLogada) {
      setModoAuth('cadastro');
      setAuthMensagem({
        tipo: 'erro',
        texto: 'Entre na sua conta para comentar.',
      });
      setAbaAtiva('auth');
      return;
    }

    const texto = (respostasRascunho[topicoId] || '').trim();
    if (!texto) return;

    setTopicos((prev) =>
      prev.map((t) => {
        if (t.id !== topicoId) return t;
        return {
          ...t,
          comentarios: [
            ...t.comentarios,
            {
              id: `c-${Date.now()}`,
              autora: usuariaLogada.nomeCompleto || usuariaLogada.email.split('@')[0],
              autoraId: usuariaLogada.id,
              autoraEmail: usuariaLogada.email,
              texto,
              curtidas: 0,
              curtidoPorMim: false,
              respostas: [],
            },
          ],
        };
      })
    );
    adicionarNotificacao('Seu comentário foi publicado.');
    setRespostasRascunho((prev) => ({ ...prev, [topicoId]: '' }));
  };

  const handleCurtirComentario = (topicoId, comentarioId) => {
    setTopicos((prev) =>
      prev.map((t) => {
        if (t.id !== topicoId) return t;
        return {
          ...t,
          comentarios: t.comentarios.map((c) => {
            if (c.id !== comentarioId) return c;
            const curtir = !c.curtidoPorMim;
            return {
              ...c,
              curtidoPorMim: curtir,
              curtidas: curtir ? (c.curtidas || 0) + 1 : Math.max(0, (c.curtidas || 0) - 1),
            };
          }),
        };
      })
    );
  };

  const handleResponderComentario = (e, topicoId, comentarioId) => {
    e.preventDefault();
    if (!usuariaLogada) return;
    const chave = `${topicoId}_${comentarioId}`;
    const texto = (textoRespostaComentario[chave] || '').trim();
    if (!texto) return;

    setTopicos((prev) =>
      prev.map((t) => {
        if (t.id !== topicoId) return t;
        return {
          ...t,
          comentarios: t.comentarios.map((c) => {
            if (c.id !== comentarioId) return c;
            return {
              ...c,
              respostas: [
                ...(c.respostas || []),
                {
                  id: `r-${Date.now()}`,
                  autora: usuariaLogada.nomeCompleto || usuariaLogada.email.split('@')[0],
                  autoraId: usuariaLogada.id,
                  texto,
                },
              ],
            };
          }),
        };
      })
    );
    setTextoRespostaComentario((prev) => ({ ...prev, [chave]: '' }));
    setRespostaComentarioAberta((prev) => ({ ...prev, [chave]: false }));
  };

  // ============================================================================
  // MENSAGENS DIRETAS: APENAS BUSCANDO PELO NOME DE QUEM VOCÊ TEM CONEXÃO
  // ============================================================================
  const conexoesFiltradasPorNome = (dadosUsuaria.conexoes || []).filter(
    (c) =>
      buscaConexaoNome.trim().length > 0 &&
      c.nomeCompleto.toLowerCase().includes(buscaConexaoNome.trim().toLowerCase())
  );

  const enviarMensagemDm = (e) => {
    e.preventDefault();
    if (!textoDm.trim() || !conexaoSelecionadaChat || !usuariaLogada) return;
    const chave = conexaoSelecionadaChat.id;
    const novaMsg = {
      id: `dm-${Date.now()}`,
      texto: textoDm.trim(),
      hora: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    };

    setDadosUsuaria((prev) => ({
      ...prev,
      dms: {
        ...(prev.dms || {}),
        [chave]: [...((prev.dms || {})[chave] || []), novaMsg],
      },
    }));
    adicionarNotificacao(`Mensagem enviada para ${conexaoSelecionadaChat.nomeCompleto}.`);
    setTextoDm('');
  };

  // ============================================================================
  // EDIÇÃO PERFIL, FOTO DA ADA E CADASTRO COM SENHA FORTE
  // ============================================================================
  const salvarAtualizacaoPerfil = async (dadosAtualizados) => {
    setUsuariaLogada(dadosAtualizados);
    setPerfilForm(dadosAtualizados);
    setSecaoEditando(null);
    if (dadosAtualizados?.id) {
      await persistirNoBanco(`/usuarias/${dadosAtualizados.id}`, dadosAtualizados);
    }
  };

  const handleUploadFotoDireta = (e, campo) => {
    const arquivo = e.target.files?.[0];
    if (!arquivo || !usuariaLogada) return;
    const leitor = new FileReader();
    leitor.onload = () => {
      if (typeof leitor.result === 'string') {
        const atualizado = { ...usuariaLogada, [campo]: leitor.result };
        salvarAtualizacaoPerfil(atualizado);
      }
    };
    leitor.readAsDataURL(arquivo);
    e.target.value = '';
  };

  const handleUploadImagemAda = (e) => {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;
    const leitor = new FileReader();
    leitor.onload = () => {
      if (typeof leitor.result === 'string') {
        setImagemAda(leitor.result);
      }
    };
    leitor.onerror = () => {
      setImagemAda(null);
    };
    leitor.readAsDataURL(arquivo);
    e.target.value = '';
  };

  const handleSubmitAuth = async (e) => {
    e.preventDefault();
    setAuthMensagem(null);

    if (modoAuth === 'cadastro') {
      const erroSenha = validarSenhaForte(formAuth.senha);
      if (erroSenha) {
        setAuthMensagem({ tipo: 'erro', texto: erroSenha });
        return;
      }
      if (formAuth.senha !== formAuth.confirmarSenha) {
        setAuthMensagem({
          tipo: 'erro',
          texto: 'A confirmação de senha não corresponde à senha criada.',
        });
        return;
      }
    }

    setAuthCarregando(true);
    const apelidoInicial = formAuth.email.split('@')[0] || 'Membra';
    const nomeFormatado =
      apelidoInicial.charAt(0).toUpperCase() + apelidoInicial.slice(1);

    try {
      if (modoAuth === 'cadastro') {
        const resposta = await api.post('/usuarias/cadastro', {
          nomeCompleto: nomeFormatado,
          email: formAuth.email,
          senha: formAuth.senha,
        });
        setUsuariaLogada(resposta.data);
        setAbaAtiva('perfil');
      } else {
        const resposta = await api.post('/usuarias/login', {
          email: formAuth.email,
          senha: formAuth.senha,
        });
        setUsuariaLogada(resposta.data);
        setAbaAtiva('perfil');
      }
    } catch (err) {
      setAuthMensagem({
        tipo: 'erro',
        texto:
          err.response?.data?.erro ||
          err.mensagemUsuario ||
          (modoAuth === 'cadastro'
            ? 'Não foi possível criar sua conta. Tente novamente.'
            : 'E-mail ou senha inválidos. Verifique os dados informados.'),
      });
    } finally {
      setAuthCarregando(false);
    }
  };

  // Ações contextuais Admin
  const handleCriarVagaAdmin = async (e) => {
    e.preventDefault();
    const nova = { ...novaVagaAdmin, id: `vaga-${Date.now()}` };
    try {
      const res = await api.post('/vagas', novaVagaAdmin);
      setVagasApi((prev) => [res.data || nova, ...prev]);
    } catch (err) {
      setVagasExtrasAdmin((prev) => [nova, ...prev]);
    }
    setNovaVagaAdmin({
      titulo: '',
      empresa: '',
      localizacao: '',
      modeloTrabalho: 'Remoto',
      senioridade: 'Júnior',
      area: 'Desenvolvimento',
      faixaSalarial: '',
      descricao: '',
    });
    setCriandoVagaInline(false);
  };

  const handleExcluirVagaAdmin = (vagaId) => {
    setVagasExtrasAdmin((prev) => prev.filter((v) => v.id !== vagaId));
    setVagasApi((prev) => prev.filter((v) => v.id !== vagaId));
  };

  const handleCriarWorkshopAdmin = (e) => {
    e.preventDefault();
    const novo = { ...novoWorkshopAdmin, id: `ws-${Date.now()}` };
    setWorkshopsExtrasAdmin((prev) => [novo, ...prev]);
    setNovoWorkshopAdmin({
      titulo: '',
      palestrante: '',
      dataInicio: '2026-12-22T19:00:00',
      formato: 'Online',
      descricao: '',
    });
    setCriandoWorkshopInline(false);
  };

  const handleCriarProgramaAdmin = (e) => {
    e.preventDefault();
    const novo = { ...novoProgramaAdmin, id: `ap-${Date.now()}` };
    setProgramasExtrasAdmin((prev) => [novo, ...prev]);
    setNovoProgramaAdmin({
      empresa: '',
      titulo: '',
      prazo: '30 de dezembro de 2026',
      descricao: '',
    });
    setCriandoProgramaInline(false);
  };

  // Helpers de data e calendário real
  const formatarDataWorkshop = (dataIso) => {
    if (!dataIso) return { dia: '—', mes: 'DATA', hora: '', completo: '' };
    const data = new Date(dataIso);
    if (Number.isNaN(data.getTime())) return { dia: '—', mes: 'DATA', hora: '', completo: '' };
    return {
      dia: String(data.getDate()).padStart(2, '0'),
      mes: data.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '').toUpperCase(),
      hora: data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      completo: data.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }),
      diaNumero: data.getDate(),
      mesNumero: data.getMonth(),
      anoNumero: data.getFullYear(),
    };
  };

  const mudarMesCalendario = (delta) => {
    const novaData = new Date(anoCalendario, mesCalendario + delta, 1);
    setAnoCalendario(novaData.getFullYear());
    setMesCalendario(novaData.getMonth());
  };

  const primeiroDiaSemana = new Date(anoCalendario, mesCalendario, 1).getDay();
  const totalDiasMes = new Date(anoCalendario, mesCalendario + 1, 0).getDate();
  const celulasCalendario = [
    ...Array.from({ length: primeiroDiaSemana }, () => null),
    ...Array.from({ length: totalDiasMes }, (_, i) => i + 1),
  ];

  const nomeMesAno = new Date(anoCalendario, mesCalendario, 1).toLocaleDateString('pt-BR', {
    month: 'long',
    year: 'numeric',
  });

  const diasMarcadosNoMesAtual = new Set(
    (dadosUsuaria.workshops || [])
      .map((w) => formatarDataWorkshop(w.dataInicio))
      .filter((d) => d.anoNumero === anoCalendario && d.mesNumero === mesCalendario)
      .map((d) => d.diaNumero)
  );

  const ETAPAS_CANDIDATURA = [
    'Currículo enviado',
    'Em análise pelo RH',
    'Entrevista técnica',
    'Proposta recebida',
  ];

  const notificacoesUsuario = usuariaLogada ? dadosUsuaria.notificacoes || [] : [];
  const naoLidasCount = notificacoesUsuario.filter((n) => !n.lida).length;
  const solicitacoesRecebidasUsuario = usuariaLogada
    ? dadosUsuaria.solicitacoesRecebidas || []
    : [];
  const conexoesUsuario = usuariaLogada ? dadosUsuaria.conexoes || [] : [];

  return (
    <div className="page-shell">
      <input
        ref={inputImgAdaRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        style={{ display: 'none' }}
        onChange={handleUploadImagemAda}
      />

      {/* CABEÇALHO */}
      <header className="topbar">
        <div className="topbar-inner">
          <button
            type="button"
            className="brand-logo"
            onClick={() => {
              setPerfilVisitado(null);
              setAbaAtiva('inicio');
            }}
          >
            <span className="brand-ada">Ada</span>
            <span className="brand-code">Code</span>
            <span className="brand-dot" aria-hidden="true" />
          </button>

          <nav className="nav-links" aria-label="Navegação principal">
            <button
              type="button"
              className={`nav-btn ${abaAtiva === 'vagas' ? 'active' : ''}`}
              onClick={() => setAbaAtiva('vagas')}
            >
              Vagas
            </button>
            <button
              type="button"
              className={`nav-btn ${abaAtiva === 'workshops' ? 'active' : ''}`}
              onClick={() => setAbaAtiva('workshops')}
            >
              Workshops
            </button>
            <button
              type="button"
              className={`nav-btn ${abaAtiva === 'apadrinhamento' ? 'active' : ''}`}
              onClick={() => setAbaAtiva('apadrinhamento')}
            >
              Apadrinhamento
            </button>
            <button
              type="button"
              className={`nav-btn ${abaAtiva === 'comunidade' ? 'active' : ''}`}
              onClick={() => {
                setPerfilVisitado(null);
                setAbaAtiva('comunidade');
              }}
            >
              Comunidade
            </button>
            <button
              type="button"
              className={`nav-btn ${abaAtiva === 'ada' ? 'active' : ''}`}
              onClick={() => setAbaAtiva('ada')}
            >
              Quem somos nós
            </button>
          </nav>

          <div className="header-actions">
            {isAdmin && (
              <button
                type="button"
                className={modoEdicaoAdmin ? 'btn-applied' : 'btn-ghost'}
                onClick={() => setModoEdicaoAdmin((prev) => !prev)}
              >
                {modoEdicaoAdmin ? '✓ Editando site' : 'Editar site'}
              </button>
            )}

            {usuariaLogada ? (
              <>
                {/* Ícone de Mensagens (busca por conexão) */}
                <button
                  type="button"
                  className="icon-nav-btn"
                  title="Mensagens com conexões"
                  aria-label="Mensagens com conexões"
                  onClick={() => {
                    setChatDockAberto((prev) => !prev);
                    setChatMinimizado(false);
                  }}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                </button>

                {/* Sininho de Notificações */}
                <div className="popover-wrapper">
                  <button
                    type="button"
                    className="icon-nav-btn"
                    title="Notificações"
                    aria-label="Notificações"
                    onClick={() => {
                      setSininhoAberto((prev) => !prev);
                      setDadosUsuaria((prev) => ({
                        ...prev,
                        notificacoes: (prev.notificacoes || []).map((n) => ({
                          ...n,
                          lida: true,
                        })),
                      }));
                    }}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                    </svg>
                    {naoLidasCount + solicitacoesRecebidasUsuario.length > 0 && (
                      <span className="badge-counter">
                        {naoLidasCount + solicitacoesRecebidasUsuario.length}
                      </span>
                    )}
                  </button>

                  {sininhoAberto && (
                    <div className="notifications-popover">
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: 8,
                        }}
                      >
                        <strong>Notificações</strong>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {notificacoesUsuario.length > 0 && (
                            <button
                              type="button"
                              className="btn-danger-subtle"
                              onClick={() =>
                                setDadosUsuaria((prev) => ({ ...prev, notificacoes: [] }))
                              }
                            >
                              Limpar tudo
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn-edit-inline"
                            onClick={() => setSininhoAberto(false)}
                          >
                            ✕
                          </button>
                        </div>
                      </div>

                      {solicitacoesRecebidasUsuario.map((req) => (
                        <div
                          key={req.id}
                          className="notif-item"
                          style={{ backgroundColor: 'var(--bg-surface)', padding: 8, borderRadius: 8 }}
                        >
                          <div>
                            <div>
                              <strong>{req.nomeCompleto}</strong> enviou solicitação de conexão
                            </div>
                            <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                              <button
                                type="button"
                                className="btn-solid"
                                style={{ padding: '4px 9px', fontSize: '0.74rem' }}
                                onClick={() => aceitarSolicitacaoConexao(req)}
                              >
                                Aceitar
                              </button>
                              <button
                                type="button"
                                className="btn-ghost"
                                style={{ padding: '4px 9px', fontSize: '0.74rem' }}
                                onClick={() => recusarSolicitacaoConexao(req.id)}
                              >
                                Recusar
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}

                      {notificacoesUsuario.length === 0 &&
                      solicitacoesRecebidasUsuario.length === 0 ? (
                        <p className="feed-desc" style={{ margin: 0 }}>
                          Nenhuma notificação no momento.
                        </p>
                      ) : (
                        notificacoesUsuario.map((n) => (
                          <div key={n.id} className="notif-item">
                            <div>
                              <div>{n.texto}</div>
                              <small style={{ color: 'var(--text-muted)' }}>{n.hora}</small>
                            </div>
                            <button
                              type="button"
                              className="btn-danger-subtle"
                              onClick={() =>
                                setDadosUsuaria((prev) => ({
                                  ...prev,
                                  notificacoes: (prev.notificacoes || []).filter(
                                    (item) => item.id !== n.id
                                  ),
                                }))
                              }
                            >
                              Excluir
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className="user-pill"
                  onClick={() => setAbaAtiva('perfil')}
                >
                  <span className="user-avatar">
                    {usuariaLogada.fotoPerfil ? (
                      <img src={usuariaLogada.fotoPerfil} alt={usuariaLogada.nomeCompleto} />
                    ) : (
                      (usuariaLogada.nomeCompleto || 'A').charAt(0).toUpperCase()
                    )}
                  </span>
                  Meu perfil
                </button>

                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => {
                    setUsuariaLogada(null);
                    setAbaAtiva('inicio');
                  }}
                >
                  Sair
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => {
                    setModoAuth('login');
                    setAuthMensagem(null);
                    setAbaAtiva('auth');
                  }}
                >
                  Entrar
                </button>
                <button
                  type="button"
                  className="btn-solid"
                  onClick={() => {
                    setModoAuth('cadastro');
                    setAuthMensagem(null);
                    setAbaAtiva('auth');
                  }}
                >
                  Fazer parte
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="main-content">
        {/* ================= INÍCIO ================= */}
        {abaAtiva === 'inicio' && (
          <>
            <section className="hero-grid">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <div className="eyebrow" style={{ marginBottom: 0 }}>
                    {textosSite.eyebrowCapa}
                  </div>
                  {isAdmin && modoEdicaoAdmin && (
                    <button
                      type="button"
                      className="btn-edit-inline"
                      onClick={() => setEditandoTextoCapa((prev) => !prev)}
                    >
                      {editandoTextoCapa ? 'Concluir' : 'Editar capa'}
                    </button>
                  )}
                </div>

                {isAdmin && modoEdicaoAdmin && editandoTextoCapa ? (
                  <div className="panel-box form-stack" style={{ marginTop: 12 }}>
                    <div className="form-field">
                      <label>Título — parte 1</label>
                      <input
                        type="text"
                        value={textosSite.tituloCapaParte1}
                        onChange={(e) =>
                          setTextosSite({ ...textosSite, tituloCapaParte1: e.target.value })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label>Título — destaque</label>
                      <input
                        type="text"
                        value={textosSite.tituloCapaDestaque}
                        onChange={(e) =>
                          setTextosSite({ ...textosSite, tituloCapaDestaque: e.target.value })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label>Subtítulo</label>
                      <textarea
                        rows={3}
                        value={textosSite.subtituloCapa}
                        onChange={(e) =>
                          setTextosSite({ ...textosSite, subtituloCapa: e.target.value })
                        }
                      />
                    </div>
                    <button
                      type="button"
                      className="btn-solid"
                      onClick={() => setEditandoTextoCapa(false)}
                    >
                      Salvar textos
                    </button>
                  </div>
                ) : (
                  <>
                    <h1 className="hero-title" style={{ marginTop: 8 }}>
                      {textosSite.tituloCapaParte1}
                      <em>{textosSite.tituloCapaDestaque}</em>
                      {textosSite.tituloCapaParte2}
                    </h1>
                    <p className="hero-subtitle">{textosSite.subtituloCapa}</p>
                  </>
                )}

                <div className="hero-cta-row">
                  <button
                    type="button"
                    className="btn-solid"
                    onClick={() => {
                      if (usuariaLogada) setAbaAtiva('perfil');
                      else {
                        setModoAuth('cadastro');
                        setAbaAtiva('auth');
                      }
                    }}
                  >
                    {usuariaLogada ? 'Acessar meu perfil →' : 'Fazer parte da rede →'}
                  </button>
                  <button type="button" className="btn-ghost" onClick={() => setAbaAtiva('vagas')}>
                    Ver oportunidades
                  </button>
                </div>

                <div className="metrics-strip">
                  <div className="metric-item">
                    <strong>{todasVagas.length}</strong>
                    <span>Vagas abertas</span>
                  </div>
                  <div className="metric-item">
                    <strong>{todosWorkshops.length}</strong>
                    <span>Workshops</span>
                  </div>
                  <div className="metric-item">
                    <strong>{topicos.length}</strong>
                    <span>Discussões ativas</span>
                  </div>
                </div>
              </div>

              <div
                className="hero-media-wrapper"
                role="button"
                tabIndex={0}
                onClick={() => setAbaAtiva('ada')}
                onKeyDown={(e) => e.key === 'Enter' && setAbaAtiva('ada')}
              >
                <div className="hero-media-outline" aria-hidden="true" />
                <div className="hero-media-box">
                  {isAdmin && modoEdicaoAdmin && (
                    <button
                      type="button"
                      className="ada-photo-edit-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        inputImgAdaRef.current?.click();
                      }}
                    >
                      Alterar foto da Ada
                    </button>
                  )}

                  {imagemAda ? (
                    <>
                      <img
                        src={imagemAda}
                        alt="Ada Lovelace"
                        className="hero-media-img"
                        onError={() => setImagemAda(null)}
                      />
                      <div className="hero-img-caption-bar">
                        <span>Ada Lovelace (1815 – 1852)</span>
                        <strong>Quem somos nós & Ada →</strong>
                      </div>
                    </>
                  ) : (
                    <div className="hero-placeholder-art">
                      <span className="ada-badge">1815 – 1852 · Ada Lovelace</span>
                      <div>
                        <p className="ada-quote">
                          “A imaginação é a faculdade da descoberta, por excelência.”
                        </p>
                        <p className="ada-caption">
                          Clique para ler sobre o projeto AdaCode e quem foi Ada Lovelace →
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>

            <section className="dark-pillars-band">
              <div className="eyebrow light">O QUE VOCÊ ENCONTRA AQUI</div>
              <h2>Três caminhos, uma mesma rede.</h2>

              <div className="pillars-grid">
                <article className="dark-pillar-card">
                  <div>
                    <h3>Vagas com equidade</h3>
                    <p>
                      De estágio e transição de carreira a cargos sêniores com faixas salariais
                      transparentes desde a primeira etapa.
                    </p>
                  </div>
                  <button type="button" className="link-gold" onClick={() => setAbaAtiva('vagas')}>
                    Explorar →
                  </button>
                </article>

                <article className="dark-pillar-card">
                  <div>
                    <h3>Workshops práticos</h3>
                    <p>
                      Portfólio, transição de carreira, negociação e arquitetura com quem vive isso
                      todo dia.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="link-gold"
                    onClick={() => setAbaAtiva('workshops')}
                  >
                    Explorar →
                  </button>
                </article>

                <article className="dark-pillar-card">
                  <div>
                    <h3>Fórum & Conexões</h3>
                    <p>
                      Espaço aberto para trocar vivências reais, dicas de estudo, conexões e
                      mensagens diretas.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="link-gold"
                    onClick={() => setAbaAtiva('comunidade')}
                  >
                    Abrir comunidade →
                  </button>
                </article>
              </div>
            </section>

            <section className="section-block">
              <div className="section-top-row">
                <div>
                  <div className="eyebrow">RECÉM-PUBLICADAS</div>
                  <h2>Vagas da semana</h2>
                </div>
                <button type="button" className="btn-ghost" onClick={() => setAbaAtiva('vagas')}>
                  Filtrar todas as vagas →
                </button>
              </div>

              <div className="panel-box">
                {todasVagas.slice(0, 4).map((vaga) => (
                  <div key={vaga.id} className="vaga-standard-row">
                    <div>
                      <div className="feed-company">{vaga.empresa}</div>
                      <h3 className="feed-title">{vaga.titulo}</h3>
                      <div className="feed-meta">
                        <span>📍 {vaga.localizacao}</span>
                        {vaga.faixaSalarial && <span>· 💰 {vaga.faixaSalarial}</span>}
                      </div>
                    </div>

                    <div className="vaga-right-col">
                      <div className="tags-group">
                        <span className="tag-pill">{vaga.area}</span>
                        <span className="tag-pill mint">{vaga.modeloTrabalho}</span>
                        <span className="tag-pill gold">{vaga.senioridade}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="closing-quote-block">
              <blockquote>
                {textosSite.citacaoFinalParte1}
                <em>{textosSite.citacaoFinalDestaque}</em>
                {textosSite.citacaoFinalParte2}
              </blockquote>
              <p className="feed-desc" style={{ margin: '0 auto 18px' }}>
                O princípio por trás da rede AdaCode
              </p>
              {!usuariaLogada && (
                <button
                  type="button"
                  className="btn-solid"
                  onClick={() => {
                    setModoAuth('cadastro');
                    setAbaAtiva('auth');
                  }}
                >
                  Criar meu perfil gratuito
                </button>
              )}
            </section>
          </>
        )}

        {/* ================= QUEM SOMOS NÓS + POR QUE ADA LOVELACE ================= */}
        {abaAtiva === 'ada' && (
          <section>
            <div className="eyebrow">QUEM SOMOS NÓS</div>
            <h1 className="hero-title">
              Construindo portas reais para <em>mulheres na tecnologia.</em>
            </h1>
            <p className="hero-subtitle">
              O <strong>AdaCode</strong> nasceu com um propósito claro: reduzir barreiras de entrada,
              fortalecer a permanência e ampliar a representatividade de mulheres na área de
              tecnologia — alinhado ao <strong>ODS 5 (Igualdade de Gênero)</strong>.
            </p>

            <div className="two-col-cards" style={{ marginBottom: 28 }}>
              <div className="panel-box">
                <div className="eyebrow">IDEALIZAÇÃO & IMPORTÂNCIA</div>
                <h3 style={{ marginTop: 0 }}>Por que criamos este espaço?</h3>
                <p className="feed-desc">
                  Muitas mulheres chegam à tecnologia por caminhos diversos: faculdades, cursos
                  intensivos, transição de carreira ou recolocação profissional. Ainda assim,
                  enfrentam processos opacos, falta de indicações e ambientes pouco acolhedores.
                </p>
                <p className="feed-desc" style={{ marginBottom: 0 }}>
                  Aqui reunimos vagas com faixas salariais transparentes, workshops práticos,
                  programas de apadrinhamento e uma comunidade de apoio mútuo para que ninguém
                  caminhe sozinha.
                </p>
              </div>

              <div className="panel-box">
                <div className="eyebrow">NOSSOS PILARES</div>
                <h3 style={{ marginTop: 0 }}>Como atuamos na prática</h3>
                <p className="feed-desc">
                  <strong>1. Transparência e equidade:</strong> vagas organizadas por área,
                  modalidade e faixa salarial real.
                </p>
                <p className="feed-desc">
                  <strong>2. Troca genuína:</strong> fórum para compartilhar vivências reais,
                  dúvidas técnicas e aprendizados de carreira.
                </p>
                <p className="feed-desc" style={{ marginBottom: 0 }}>
                  <strong>3. Conexão com propósito:</strong> rede entre iniciantes, profissionais em
                  transição e lideranças.
                </p>
              </div>
            </div>

            {/* SEÇÃO DEDICADA A ADA LOVELACE */}
            <div className="panel-box" style={{ marginBottom: 20 }}>
              <div className="eyebrow">POR QUE ADA LOVELACE?</div>
              <h2 style={{ marginTop: 0 }}>Quem foi Ada Lovelace e por que leva o nome dela</h2>

              <div className="hero-grid" style={{ marginBottom: 0 }}>
                <div>
                  <p className="feed-desc">
                    <strong>Augusta Ada Byron, Condessa de Lovelace (1815–1852)</strong>, foi uma
                    matemática e escritora visionária. Em <strong>1843</strong>, ao traduzir e anotar
                    os estudos sobre a Máquina Analítica de Charles Babbage, escreveu o que é
                    reconhecido como o <strong>primeiro algoritmo</strong> pensado para ser
                    executado por uma máquina.
                  </p>
                  <p className="feed-desc">
                    Mais do que cálculos, Ada compreendeu que uma máquina programável poderia
                    manipular símbolos, criar música e gerar gráficos — antecipando a própria
                    essência do software moderno.
                  </p>
                  <p className="feed-desc" style={{ marginBottom: 0 }}>
                    Homenagear Ada Lovelace é lembrar que a computação nasceu também do olhar
                    criativo e analítico de uma mulher — e que o futuro da tecnologia pertence a
                    todas.
                  </p>
                </div>

                <div className="hero-media-wrapper" style={{ cursor: 'default' }}>
                  <div className="hero-media-outline" aria-hidden="true" />
                  <div className="hero-media-box">
                    {isAdmin && modoEdicaoAdmin && (
                      <button
                        type="button"
                        className="ada-photo-edit-btn"
                        onClick={() => inputImgAdaRef.current?.click()}
                      >
                        Alterar foto da Ada
                      </button>
                    )}

                    {imagemAda ? (
                      <img
                        src={imagemAda}
                        alt="Ada Lovelace"
                        className="hero-media-img"
                        onError={() => setImagemAda(null)}
                      />
                    ) : (
                      <div className="hero-placeholder-art">
                        <span className="ada-badge">1815 – 1852 · Nota G (1843)</span>
                        <div>
                          <p className="ada-quote">
                            “A Máquina Analítica tece padrões algébricos assim como o tear de
                            Jacquard tece flores e folhas.”
                          </p>
                          <p className="ada-caption">
                            Ada Lovelace · Pioneira da programação
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ================= ABA VAGAS ================= */}
        {abaAtiva === 'vagas' && (
          <section>
            <div className="section-top-row">
              <div>
                <div className="eyebrow">OPORTUNIDADES</div>
                <h1 className="hero-title" style={{ marginBottom: 6 }}>
                  Vagas para <em>começar, migrar ou liderar.</em>
                </h1>
              </div>

              {isAdmin && modoEdicaoAdmin && (
                <button
                  type="button"
                  className="btn-solid"
                  onClick={() => setCriandoVagaInline((prev) => !prev)}
                >
                  {criandoVagaInline ? 'Fechar' : '+ Nova vaga'}
                </button>
              )}
            </div>

            <p className="hero-subtitle">
              Filtre por área, modalidade de trabalho e faixa salarial real.
            </p>

            {isAdmin && modoEdicaoAdmin && criandoVagaInline && (
              <form
                className="panel-box form-stack"
                style={{ marginBottom: 18, border: '1.5px solid var(--accent-gold)' }}
                onSubmit={handleCriarVagaAdmin}
              >
                <h3 style={{ marginTop: 0 }}>Publicar vaga</h3>
                <div className="form-two-cols">
                  <div className="form-field">
                    <label>Título da vaga</label>
                    <input
                      type="text"
                      value={novaVagaAdmin.titulo}
                      onChange={(e) =>
                        setNovaVagaAdmin({ ...novaVagaAdmin, titulo: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label>Empresa</label>
                    <input
                      type="text"
                      value={novaVagaAdmin.empresa}
                      onChange={(e) =>
                        setNovaVagaAdmin({ ...novaVagaAdmin, empresa: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
                <div className="form-two-cols">
                  <div className="form-field">
                    <label>Localização</label>
                    <input
                      type="text"
                      value={novaVagaAdmin.localizacao}
                      onChange={(e) =>
                        setNovaVagaAdmin({ ...novaVagaAdmin, localizacao: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label>Faixa salarial</label>
                    <input
                      type="text"
                      placeholder="Ex: R$ 4.000 – R$ 5.000"
                      value={novaVagaAdmin.faixaSalarial}
                      onChange={(e) =>
                        setNovaVagaAdmin({ ...novaVagaAdmin, faixaSalarial: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="form-field">
                  <label>Descrição</label>
                  <textarea
                    rows={2}
                    value={novaVagaAdmin.descricao}
                    onChange={(e) =>
                      setNovaVagaAdmin({ ...novaVagaAdmin, descricao: e.target.value })
                    }
                    required
                  />
                </div>
                <button type="submit" className="btn-solid">
                  Salvar vaga
                </button>
              </form>
            )}

            <div className="filters-bar">
              <div className="form-field">
                <label htmlFor="filtroArea">Área</label>
                <select
                  id="filtroArea"
                  value={filtroArea}
                  onChange={(e) => setFiltroArea(e.target.value)}
                >
                  <option value="Todas">Todas as áreas</option>
                  <option value="Desenvolvimento">Desenvolvimento</option>
                  <option value="Segurança">Segurança</option>
                  <option value="Dados">Dados</option>
                  <option value="Produto">Produto</option>
                  <option value="Design">Design</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="filtroModalidade">Modalidade</label>
                <select
                  id="filtroModalidade"
                  value={filtroModalidade}
                  onChange={(e) => setFiltroModalidade(e.target.value)}
                >
                  <option value="Todas">Todas</option>
                  <option value="Remoto">Remoto</option>
                  <option value="Híbrido">Híbrido</option>
                  <option value="Presencial">Presencial</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="filtroSalario">Faixa salarial</label>
                <select
                  id="filtroSalario"
                  value={filtroSalario}
                  onChange={(e) => setFiltroSalario(e.target.value)}
                >
                  <option value="Todos">Qualquer faixa</option>
                  <option value="ate2500">Até R$ 2.500</option>
                  <option value="2500a5000">R$ 2.501 – R$ 5.000</option>
                  <option value="5000a9000">R$ 5.001 – R$ 9.000</option>
                  <option value="9000a15000">R$ 9.001 – R$ 15.000</option>
                  <option value="acima15000">Acima de R$ 15.000</option>
                </select>
              </div>

              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setFiltroArea('Todas');
                  setFiltroModalidade('Todas');
                  setFiltroSalario('Todos');
                }}
              >
                Limpar
              </button>
            </div>

            <div className="panel-box">
              {vagasFiltradas.map((vaga) => {
                const candidatada = estaInscrita('vagas', vaga.id);
                return (
                  <article key={vaga.id} className="vaga-standard-row">
                    <div>
                      <div className="feed-company">{vaga.empresa}</div>
                      <h3 className="feed-title">{vaga.titulo}</h3>
                      <p className="feed-desc">{vaga.descricao}</p>
                      <div className="feed-meta">
                        <span>📍 {vaga.localizacao}</span>
                        {vaga.faixaSalarial && <span>· 💰 {vaga.faixaSalarial}</span>}
                      </div>
                    </div>

                    <div className="vaga-right-col">
                      <div className="tags-group">
                        <span className="tag-pill">{vaga.area}</span>
                        <span className="tag-pill mint">{vaga.modeloTrabalho}</span>
                        <span className="tag-pill gold">{vaga.senioridade}</span>
                      </div>

                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          type="button"
                          className={candidatada ? 'btn-applied' : 'btn-ghost'}
                          onClick={() => exigirLoginOuAlternar('vagas', vaga)}
                        >
                          {candidatada ? '✓ Candidatura enviada' : 'Candidatar-me'}
                        </button>

                        {isAdmin && modoEdicaoAdmin && (
                          <button
                            type="button"
                            className="btn-danger-subtle"
                            onClick={() => handleExcluirVagaAdmin(vaga.id)}
                          >
                            Excluir
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* ================= ABA WORKSHOPS ================= */}
        {abaAtiva === 'workshops' && (
          <section>
            <div className="section-top-row">
              <div>
                <div className="eyebrow">WORKSHOPS</div>
                <h1 className="hero-title" style={{ marginBottom: 6 }}>
                  Aprenda com quem <em>já abriu o caminho.</em>
                </h1>
              </div>

              {isAdmin && modoEdicaoAdmin && (
                <button
                  type="button"
                  className="btn-solid"
                  onClick={() => setCriandoWorkshopInline((prev) => !prev)}
                >
                  {criandoWorkshopInline ? 'Fechar' : '+ Novo workshop'}
                </button>
              )}
            </div>

            {isAdmin && modoEdicaoAdmin && criandoWorkshopInline && (
              <form
                className="panel-box form-stack"
                style={{ marginBottom: 18, border: '1.5px solid var(--accent-gold)' }}
                onSubmit={handleCriarWorkshopAdmin}
              >
                <div className="form-two-cols">
                  <div className="form-field">
                    <label>Título</label>
                    <input
                      type="text"
                      value={novoWorkshopAdmin.titulo}
                      onChange={(e) =>
                        setNovoWorkshopAdmin({ ...novoWorkshopAdmin, titulo: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label>Palestrante</label>
                    <input
                      type="text"
                      value={novoWorkshopAdmin.palestrante}
                      onChange={(e) =>
                        setNovoWorkshopAdmin({
                          ...novoWorkshopAdmin,
                          palestrante: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                </div>
                <div className="form-two-cols">
                  <div className="form-field">
                    <label>Data e horário</label>
                    <input
                      type="datetime-local"
                      value={novoWorkshopAdmin.dataInicio.slice(0, 16)}
                      onChange={(e) =>
                        setNovoWorkshopAdmin({ ...novoWorkshopAdmin, dataInicio: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label>Formato</label>
                    <select
                      value={novoWorkshopAdmin.formato}
                      onChange={(e) =>
                        setNovoWorkshopAdmin({ ...novoWorkshopAdmin, formato: e.target.value })
                      }
                    >
                      <option value="Online">Online</option>
                      <option value="Presencial">Presencial</option>
                    </select>
                  </div>
                </div>
                <div className="form-field">
                  <label>Descrição</label>
                  <input
                    type="text"
                    value={novoWorkshopAdmin.descricao}
                    onChange={(e) =>
                      setNovoWorkshopAdmin({ ...novoWorkshopAdmin, descricao: e.target.value })
                    }
                    required
                  />
                </div>
                <button type="submit" className="btn-solid">
                  Salvar workshop
                </button>
              </form>
            )}

            <div className="panel-box">
              {todosWorkshops.map((w) => {
                const dt = formatarDataWorkshop(w.dataInicio);
                const inscrita = estaInscrita('workshops', w.id);
                return (
                  <article key={w.id} className="workshop-row">
                    <div className="workshop-left">
                      <div className="date-box">
                        <strong>{dt.dia}</strong>
                        <span>{dt.mes}</span>
                      </div>
                      <div>
                        <span className="tag-pill mint">{w.formato}</span>
                        <h3 className="feed-title" style={{ marginTop: 6 }}>
                          {w.titulo}
                        </h3>
                        <div className="feed-meta">
                          <span>
                            Com <strong>{w.palestrante}</strong>
                          </span>
                          {dt.hora && <span>· {dt.hora}</span>}
                        </div>
                        <p className="feed-desc">{w.descricao}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      className={inscrita ? 'btn-applied' : 'btn-ghost'}
                      onClick={() => exigirLoginOuAlternar('workshops', w)}
                    >
                      {inscrita ? '✓ Presença confirmada' : 'Marcar presença'}
                    </button>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* ================= ABA APADRINHAMENTO ================= */}
        {abaAtiva === 'apadrinhamento' && (
          <section>
            <div className="section-top-row">
              <div>
                <div className="eyebrow">APADRINHAMENTO CORPORATIVO</div>
                <h1 className="hero-title" style={{ marginBottom: 6 }}>
                  Alguém com poder de decisão <em>ao seu lado.</em>
                </h1>
              </div>

              {isAdmin && modoEdicaoAdmin && (
                <button
                  type="button"
                  className="btn-solid"
                  onClick={() => setCriandoProgramaInline((prev) => !prev)}
                >
                  {criandoProgramaInline ? 'Fechar' : '+ Novo programa'}
                </button>
              )}
            </div>

            {isAdmin && modoEdicaoAdmin && criandoProgramaInline && (
              <form
                className="panel-box form-stack"
                style={{ marginBottom: 18, border: '1.5px solid var(--accent-gold)' }}
                onSubmit={handleCriarProgramaAdmin}
              >
                <div className="form-two-cols">
                  <div className="form-field">
                    <label>Programa</label>
                    <input
                      type="text"
                      value={novoProgramaAdmin.titulo}
                      onChange={(e) =>
                        setNovoProgramaAdmin({ ...novoProgramaAdmin, titulo: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label>Empresa</label>
                    <input
                      type="text"
                      value={novoProgramaAdmin.empresa}
                      onChange={(e) =>
                        setNovoProgramaAdmin({ ...novoProgramaAdmin, empresa: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
                <div className="form-field">
                  <label>Descrição</label>
                  <input
                    type="text"
                    value={novoProgramaAdmin.descricao}
                    onChange={(e) =>
                      setNovoProgramaAdmin({ ...novoProgramaAdmin, descricao: e.target.value })
                    }
                    required
                  />
                </div>
                <button type="submit" className="btn-solid">
                  Salvar programa
                </button>
              </form>
            )}

            <div className="two-col-cards">
              {todosProgramas.map((prog) => {
                const inscrita = estaInscrita('programas', prog.id);
                return (
                  <article key={prog.id} className="program-card">
                    <div>
                      <div className="feed-company">{prog.empresa}</div>
                      <h3 className="feed-title">{prog.titulo}</h3>
                      <p className="feed-desc">{prog.descricao}</p>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 10,
                        flexWrap: 'wrap',
                      }}
                    >
                      <small style={{ color: 'var(--text-muted)' }}>
                        Até <strong>{prog.prazo}</strong>
                      </small>
                      <button
                        type="button"
                        className={inscrita ? 'btn-applied' : 'btn-ghost'}
                        onClick={() => exigirLoginOuAlternar('programas', prog)}
                      >
                        {inscrita ? '✓ Inscrita' : 'Quero participar'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* ================= COMUNIDADE & PERFIL VISITADO ================= */}
        {abaAtiva === 'comunidade' && (
          <section>
            {perfilVisitado ? (
              <div>
                <button
                  type="button"
                  className="btn-ghost"
                  style={{ marginBottom: 14 }}
                  onClick={() => setPerfilVisitado(null)}
                >
                  ← Voltar para a comunidade
                </button>

                <div className="linkedin-profile-card">
                  <div className="profile-cover-banner" />
                  <div className="profile-header-content">
                    <div className="profile-top-flex">
                      <div className="profile-avatar-large">
                        {perfilVisitado.fotoPerfil ? (
                          <img
                            src={perfilVisitado.fotoPerfil}
                            alt={perfilVisitado.nomeCompleto}
                          />
                        ) : (
                          (perfilVisitado.nomeCompleto || 'A').charAt(0).toUpperCase()
                        )}
                      </div>

                      <div style={{ display: 'flex', gap: 8 }}>
                        {statusConexaoCom(perfilVisitado.id) === 'CONECTADA' && (
                          <button
                            type="button"
                            className="btn-ghost"
                            onClick={() => {
                              setConexaoSelecionadaChat(perfilVisitado);
                              setChatDockAberto(true);
                              setChatMinimizado(false);
                            }}
                          >
                            Enviar mensagem
                          </button>
                        )}

                        <button
                          type="button"
                          className={
                            statusConexaoCom(perfilVisitado.id) === 'CONECTADA'
                              ? 'btn-applied'
                              : 'btn-solid'
                          }
                          onClick={() => handleSolicitarOuCancelarConexao(perfilVisitado)}
                        >
                          {statusConexaoCom(perfilVisitado.id) === 'CONECTADA'
                            ? '✓ Conectada'
                            : statusConexaoCom(perfilVisitado.id) === 'PENDENTE'
                            ? 'Solicitação enviada'
                            : '+ Conectar'}
                        </button>
                      </div>
                    </div>

                    <h1 style={{ margin: '0 0 4px', fontSize: '1.7rem' }}>
                      {perfilVisitado.nomeCompleto}
                    </h1>
                    <p style={{ margin: '0 0 6px', fontWeight: 600, color: 'var(--accent-green)' }}>
                      {perfilVisitado.tituloProfissional || 'Membra da Comunidade AdaCode'}
                    </p>
                    <p
                      style={{
                        margin: '0 0 12px',
                        fontSize: '0.84rem',
                        fontWeight: 700,
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {(perfilVisitado.conexoesBase || 15) +
                        (statusConexaoCom(perfilVisitado.id) === 'CONECTADA' ? 1 : 0)}{' '}
                      conexões
                    </p>

                    <div className="tags-group" style={{ marginBottom: 12 }}>
                      {perfilVisitado.momentoCarreira && (
                        <span className="tag-pill gold">{perfilVisitado.momentoCarreira}</span>
                      )}
                      {perfilVisitado.area && (
                        <span className="tag-pill">{perfilVisitado.area}</span>
                      )}
                      {perfilVisitado.cidade && (
                        <span className="tag-pill">📍 {perfilVisitado.cidade}</span>
                      )}
                    </div>

                    {perfilVisitado.bio && (
                      <div style={{ marginTop: 14 }}>
                        <h3>Sobre</h3>
                        <p className="feed-desc">{perfilVisitado.bio}</p>
                      </div>
                    )}
                    {perfilVisitado.formacao && (
                      <div style={{ marginTop: 14 }}>
                        <h3>Formação</h3>
                        <p className="feed-desc">{perfilVisitado.formacao}</p>
                      </div>
                    )}
                    {perfilVisitado.habilidades && (
                      <div style={{ marginTop: 14 }}>
                        <h3>Competências</h3>
                        <div className="skills-chips">
                          {perfilVisitado.habilidades.split(',').map((skill) => (
                            <span key={skill} className="tag-pill mint">
                              {skill.trim()}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="eyebrow">COMUNIDADE ADACODE</div>
                <h1 className="hero-title">
                  Troca real entre <em>quem constrói a rede.</em>
                </h1>
                <p className="hero-subtitle">
                  Compartilhe vivências reais, dicas de estudo, dúvidas de transição de carreira e
                  conecte-se com outras mulheres da área.
                </p>

                <div className="community-layout">
                  <div>
                    <div className="composer-card">
                      {!compositorAberto ? (
                        <div className="composer-trigger">
                          <span className="user-avatar" style={{ width: 34, height: 34 }}>
                            {(usuariaLogada?.nomeCompleto || 'A').charAt(0).toUpperCase()}
                          </span>
                          <button
                            type="button"
                            className="composer-fake-input"
                            onClick={() => {
                              if (!usuariaLogada) {
                                setModoAuth('cadastro');
                                setAuthMensagem({
                                  tipo: 'erro',
                                  texto: 'Entre ou crie sua conta para publicar.',
                                });
                                setAbaAtiva('auth');
                              } else {
                                setCompositorAberto(true);
                              }
                            }}
                          >
                            Começar uma discussão ou compartilhar uma vivência...
                          </button>
                        </div>
                      ) : (
                        <form className="form-stack" onSubmit={handleCriarTopicoForum}>
                          <div className="form-two-cols">
                            <div className="form-field">
                              <label>Tema</label>
                              <select
                                value={novoTopico.temaSelecionado}
                                onChange={(e) =>
                                  setNovoTopico({
                                    ...novoTopico,
                                    temaSelecionado: e.target.value,
                                  })
                                }
                              >
                                <option value="Vivências na Área">Vivências na Área</option>
                                <option value="Transição de Carreira">Transição de Carreira</option>
                                <option value="Equidade & Carreira">Equidade & Carreira</option>
                                <option value="Dicas & Estudos">Dicas & Estudos</option>
                                <option value="OUTRO">+ Criar meu próprio tema...</option>
                              </select>
                            </div>

                            {novoTopico.temaSelecionado === 'OUTRO' && (
                              <div className="form-field">
                                <label>Novo tema</label>
                                <input
                                  type="text"
                                  value={novoTopico.temaPersonalizado}
                                  onChange={(e) =>
                                    setNovoTopico({
                                      ...novoTopico,
                                      temaPersonalizado: e.target.value,
                                    })
                                  }
                                  required
                                />
                              </div>
                            )}
                          </div>

                          <div className="form-field">
                            <label>Título</label>
                            <input
                              type="text"
                              value={novoTopico.titulo}
                              onChange={(e) =>
                                setNovoTopico({ ...novoTopico, titulo: e.target.value })
                              }
                              required
                            />
                          </div>

                          <div className="form-field">
                            <label>Mensagem</label>
                            <textarea
                              rows={3}
                              value={novoTopico.conteudo}
                              onChange={(e) =>
                                setNovoTopico({ ...novoTopico, conteudo: e.target.value })
                              }
                              required
                            />
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                            <button
                              type="button"
                              className="btn-ghost"
                              onClick={() => setCompositorAberto(false)}
                            >
                              Cancelar
                            </button>
                            <button type="submit" className="btn-solid">
                              Publicar
                            </button>
                          </div>
                        </form>
                      )}
                    </div>

                    <div className="filter-pills">
                      {categoriasDisponiveisForum.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          className={`filter-pill ${filtroCategoriaForum === cat ? 'active' : ''}`}
                          onClick={() => setFiltroCategoriaForum(cat)}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    {topicosFiltrados.map((post) => {
                      const podeExcluirPost =
                        isAdmin ||
                        (usuariaLogada &&
                          (post.autoraEmail === usuariaLogada.email ||
                            post.autora === usuariaLogada.nomeCompleto));

                      return (
                        <article key={post.id} className="forum-post-card">
                          <div className="forum-post-header">
                            <div className="forum-author-row">
                              {post.fotoAutora ? (
                                <img
                                  src={post.fotoAutora}
                                  alt={post.autora}
                                  className="member-avatar-sm"
                                />
                              ) : (
                                <span className="user-avatar" style={{ width: 34, height: 34 }}>
                                  {(post.autora || 'A').charAt(0).toUpperCase()}
                                </span>
                              )}

                              <div>
                                <button
                                  type="button"
                                  className="author-link-btn"
                                  onClick={() => abrirPerfilDaAutora(post.autora)}
                                >
                                  {post.autora}
                                </button>
                                <div className="tags-group" style={{ marginTop: 3 }}>
                                  <span className="tag-pill mint">{post.categoria}</span>
                                  {post.tagMomento && (
                                    <span className="tag-pill gold">{post.tagMomento}</span>
                                  )}
                                </div>
                              </div>
                            </div>

                            {podeExcluirPost && (
                              <button
                                type="button"
                                className="btn-danger-subtle"
                                onClick={() => handleExcluirTopico(post.id)}
                              >
                                Excluir
                              </button>
                            )}
                          </div>

                          <h3 className="feed-title" style={{ fontSize: '1.12rem', marginTop: 8 }}>
                            {post.titulo}
                          </h3>
                          <p className="feed-desc">{post.conteudo}</p>

                          <div className="forum-actions-bar">
                            <button
                              type="button"
                              className={post.curtidoPorMim ? 'btn-applied' : 'btn-ghost'}
                              onClick={() => handleCurtirTopico(post.id)}
                            >
                              ♥ {post.curtidas}
                            </button>
                            <span className="tag-pill">
                              {post.comentarios.length} comentário(s)
                            </span>
                          </div>

                          {post.comentarios.map((c) => {
                            const chaveResp = `${post.id}_${c.id}`;
                            return (
                              <div key={c.id} className="comment-bubble">
                                <button
                                  type="button"
                                  className="author-link-btn"
                                  style={{ fontSize: '0.82rem', color: 'var(--accent-green)' }}
                                  onClick={() => abrirPerfilDaAutora(c.autora)}
                                >
                                  {c.autora}
                                </button>
                                <p className="feed-desc" style={{ margin: '3px 0 6px' }}>
                                  {c.texto}
                                </p>

                                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                                  <button
                                    type="button"
                                    className="btn-edit-inline"
                                    onClick={() => handleCurtirComentario(post.id, c.id)}
                                  >
                                    {c.curtidoPorMim ? '♥' : '♡'} {c.curtidas || 0}
                                  </button>
                                  <button
                                    type="button"
                                    className="btn-edit-inline"
                                    onClick={() =>
                                      setRespostaComentarioAberta((prev) => ({
                                        ...prev,
                                        [chaveResp]: !prev[chaveResp],
                                      }))
                                    }
                                  >
                                    Responder
                                  </button>
                                </div>

                                {(c.respostas || []).map((r) => (
                                  <div key={r.id} className="comment-reply-bubble">
                                    <button
                                      type="button"
                                      className="author-link-btn"
                                      style={{ fontSize: '0.78rem', color: 'var(--accent-green)' }}
                                      onClick={() => abrirPerfilDaAutora(r.autora)}
                                    >
                                      {r.autora}
                                    </button>
                                    <p className="feed-desc" style={{ margin: '2px 0 0', fontSize: '0.82rem' }}>
                                      {r.texto}
                                    </p>
                                  </div>
                                ))}

                                {respostaComentarioAberta[chaveResp] && (
                                  <form
                                    onSubmit={(e) => handleResponderComentario(e, post.id, c.id)}
                                    style={{ display: 'flex', gap: 6, marginTop: 8 }}
                                  >
                                    <input
                                      type="text"
                                      placeholder={`Responder a ${c.autora}...`}
                                      value={textoRespostaComentario[chaveResp] || ''}
                                      onChange={(e) =>
                                        setTextoRespostaComentario((prev) => ({
                                          ...prev,
                                          [chaveResp]: e.target.value,
                                        }))
                                      }
                                      style={{
                                        flex: 1,
                                        padding: '6px 10px',
                                        border: '1px solid var(--border-subtle)',
                                        borderRadius: 6,
                                        backgroundColor: 'var(--bg-card)',
                                        fontSize: '0.82rem',
                                      }}
                                    />
                                    <button type="submit" className="btn-solid" style={{ padding: '5px 10px', fontSize: '0.78rem' }}>
                                      Enviar
                                    </button>
                                  </form>
                                )}
                              </div>
                            );
                          })}

                          <form
                            onSubmit={(e) => handleComentarTopico(e, post.id)}
                            style={{ display: 'flex', gap: 8, marginTop: 10 }}
                          >
                            <input
                              type="text"
                              placeholder="Escreva um comentário..."
                              value={respostasRascunho[post.id] || ''}
                              onChange={(e) =>
                                setRespostasRascunho((prev) => ({
                                  ...prev,
                                  [post.id]: e.target.value,
                                }))
                              }
                              style={{
                                flex: 1,
                                padding: '8px 11px',
                                border: '1px solid var(--border-subtle)',
                                borderRadius: 6,
                                backgroundColor: 'var(--bg-surface)',
                                fontSize: '0.84rem',
                              }}
                            />
                            <button type="submit" className="btn-ghost">
                              Comentar
                            </button>
                          </form>
                        </article>
                      );
                    })}
                  </div>

                  {/* LATERAL DIREITA: MEMBRAS DA REDE */}
                  <aside className="panel-box">
                    <div className="eyebrow">PESSOAS NA REDE</div>
                    <h3 style={{ marginTop: 0 }}>Conectar e conhecer</h3>

                    {todasMembras.map((membra) => {
                      const status = statusConexaoCom(membra.id);
                      const totalConn =
                        (membra.conexoesBase || 15) + (status === 'CONECTADA' ? 1 : 0);

                      return (
                        <div key={membra.id} className="mini-member-row">
                          <div
                            style={{ display: 'flex', gap: 10, alignItems: 'center', cursor: 'pointer', flex: 1 }}
                            onClick={() => setPerfilVisitado(membra)}
                          >
                            {membra.fotoPerfil && (
                              <img
                                src={membra.fotoPerfil}
                                alt={membra.nomeCompleto}
                                className="member-avatar-sm"
                              />
                            )}
                            <div>
                              <strong style={{ fontSize: '0.88rem', display: 'block' }}>
                                {membra.nomeCompleto}
                              </strong>
                              <small style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.78rem' }}>
                                {membra.tituloProfissional}
                              </small>
                              <small style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>
                                {totalConn} conexões
                              </small>
                            </div>
                          </div>

                          <button
                            type="button"
                            className={
                              status === 'CONECTADA' || status === 'PENDENTE'
                                ? 'btn-applied'
                                : 'btn-ghost'
                            }
                            style={{ padding: '5px 10px', fontSize: '0.76rem' }}
                            onClick={() => handleSolicitarOuCancelarConexao(membra)}
                          >
                            {status === 'CONECTADA'
                              ? '✓ Conectada'
                              : status === 'PENDENTE'
                              ? 'Pendente'
                              : '+ Conectar'}
                          </button>
                        </div>
                      );
                    })}
                  </aside>
                </div>
              </>
            )}
          </section>
        )}

        {/* ================= CADASTRO E LOGIN ================= */}
        {abaAtiva === 'auth' && (
          <section className="auth-split">
            <div>
              <div className="eyebrow">REDE ADACODE</div>
              <blockquote
                className="serif"
                style={{ fontSize: '1.8rem', lineHeight: 1.25, margin: '0 0 14px' }}
              >
                “Quanto mais mulheres na sala, mais portas se abrem para as próximas.”
              </blockquote>
              <p className="hero-subtitle">
                Comece com seu e-mail e uma senha forte. Seu nome, foto, formação e preferências
                podem ser preenchidos ou editados dentro do seu perfil.
              </p>
            </div>

            <div className="panel-box">
              <h2 style={{ marginTop: 0 }}>
                {modoAuth === 'login' ? 'Entrar' : 'Criar conta'}
              </h2>

              <form className="form-stack" onSubmit={handleSubmitAuth}>
                <div className="form-field">
                  <label htmlFor="emailAuth">E-mail</label>
                  <input
                    id="emailAuth"
                    type="email"
                    placeholder="voce@exemplo.com"
                    value={formAuth.email}
                    onChange={(e) => setFormAuth({ ...formAuth, email: e.target.value })}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="senhaAuth">
                    {modoAuth === 'cadastro' ? 'Criar senha forte' : 'Senha'}
                  </label>
                  <input
                    id="senhaAuth"
                    type="password"
                    placeholder="Mín. 8 caracteres, maiúscula, minúscula, número e símbolo"
                    value={formAuth.senha}
                    onChange={(e) => setFormAuth({ ...formAuth, senha: e.target.value })}
                    required
                  />
                </div>

                {modoAuth === 'cadastro' && (
                  <div className="form-field">
                    <label htmlFor="confirmarSenhaAuth">Confirmar senha</label>
                    <input
                      id="confirmarSenhaAuth"
                      type="password"
                      placeholder="Repita a senha criada"
                      value={formAuth.confirmarSenha}
                      onChange={(e) =>
                        setFormAuth({ ...formAuth, confirmarSenha: e.target.value })
                      }
                      required
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className="btn-solid"
                  style={{ width: '100%' }}
                  disabled={authCarregando}
                >
                  {authCarregando
                    ? 'Aguarde...'
                    : modoAuth === 'login'
                    ? 'Entrar'
                    : 'Criar conta'}
                </button>

                {authMensagem && (
                  <div className={`status-banner ${authMensagem.tipo === 'erro' ? 'error' : ''}`}>
                    {authMensagem.texto}
                  </div>
                )}
              </form>

              <p style={{ textAlign: 'center', marginTop: 14, fontSize: '0.84rem' }}>
                {modoAuth === 'login' ? (
                  <>
                    Ainda não tem conta?{' '}
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ padding: '4px 10px' }}
                      onClick={() => {
                        setModoAuth('cadastro');
                        setAuthMensagem(null);
                      }}
                    >
                      Criar conta
                    </button>
                  </>
                ) : (
                  <>
                    Já possui conta?{' '}
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ padding: '4px 10px' }}
                      onClick={() => {
                        setModoAuth('login');
                        setAuthMensagem(null);
                      }}
                    >
                      Entrar
                    </button>
                  </>
                )}
              </p>
            </div>
          </section>
        )}

        {/* ================= MEU PERFIL ================= */}
        {abaAtiva === 'perfil' && usuariaLogada && (
          <section>
            <input
              ref={inputCapaRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => handleUploadFotoDireta(e, 'fotoCapa')}
            />
            <input
              ref={inputAvatarRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => handleUploadFotoDireta(e, 'fotoPerfil')}
            />

            <div className="linkedin-profile-card">
              <div
                className="profile-cover-banner"
                style={
                  usuariaLogada.fotoCapa
                    ? { backgroundImage: `url(${usuariaLogada.fotoCapa})` }
                    : undefined
                }
              >
                <button
                  type="button"
                  className="cover-edit-btn"
                  onClick={() => inputCapaRef.current?.click()}
                >
                  Alterar capa
                </button>
              </div>

              <div className="profile-header-content">
                <div className="profile-top-flex">
                  <div className="avatar-wrapper-editable">
                    <div className="profile-avatar-large">
                      {usuariaLogada.fotoPerfil ? (
                        <img src={usuariaLogada.fotoPerfil} alt={usuariaLogada.nomeCompleto} />
                      ) : (
                        (usuariaLogada.nomeCompleto || 'A').charAt(0).toUpperCase()
                      )}
                    </div>
                    <button
                      type="button"
                      className="avatar-camera-badge"
                      onClick={() => inputAvatarRef.current?.click()}
                    >
                      Foto
                    </button>
                  </div>

                  <button
                    type="button"
                    className="btn-edit-inline"
                    onClick={() => {
                      setPerfilForm(usuariaLogada);
                      setSecaoEditando(secaoEditando === 'cabecalho' ? null : 'cabecalho');
                    }}
                  >
                    {secaoEditando === 'cabecalho' ? 'Cancelar' : 'Editar perfil'}
                  </button>
                </div>

                {secaoEditando === 'cabecalho' ? (
                  <div className="form-stack" style={{ marginTop: 10 }}>
                    <div className="form-two-cols">
                      <div className="form-field">
                        <label>Nome</label>
                        <input
                          type="text"
                          value={perfilForm.nomeCompleto || ''}
                          onChange={(e) =>
                            setPerfilForm({ ...perfilForm, nomeCompleto: e.target.value })
                          }
                        />
                      </div>
                      <div className="form-field">
                        <label>Título profissional</label>
                        <input
                          type="text"
                          value={perfilForm.tituloProfissional || ''}
                          onChange={(e) =>
                            setPerfilForm({ ...perfilForm, tituloProfissional: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    <div className="form-two-cols">
                      <div className="form-field">
                        <label>Área / Formação</label>
                        <input
                          type="text"
                          value={perfilForm.area || ''}
                          onChange={(e) => setPerfilForm({ ...perfilForm, area: e.target.value })}
                        />
                      </div>
                      <div className="form-field">
                        <label>Cidade</label>
                        <input
                          type="text"
                          value={perfilForm.cidade || ''}
                          onChange={(e) => setPerfilForm({ ...perfilForm, cidade: e.target.value })}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn-solid"
                      onClick={() => salvarAtualizacaoPerfil(perfilForm)}
                    >
                      Salvar alterações
                    </button>
                  </div>
                ) : (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <h1 style={{ margin: 0, fontSize: '1.75rem' }}>
                        {usuariaLogada.nomeCompleto}
                      </h1>
                      {isAdmin && <span className="tag-pill gold">Admin</span>}
                    </div>
                    <p style={{ margin: '4px 0 6px', fontWeight: 600, color: 'var(--accent-green)' }}>
                      {usuariaLogada.tituloProfissional || 'Integrante da Rede AdaCode'}
                    </p>
                    <p style={{ margin: '0 0 10px', fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                      {conexoesUsuario.length}{' '}
                      {conexoesUsuario.length === 1 ? 'conexão' : 'conexões'}
                    </p>
                    <div className="tags-group">
                      {usuariaLogada.area && <span className="tag-pill">{usuariaLogada.area}</span>}
                      {usuariaLogada.cidade && (
                        <span className="tag-pill">📍 {usuariaLogada.cidade}</span>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* SOBRE */}
            <div className="profile-section-card">
              <div className="profile-section-header">
                <h3>Sobre</h3>
                <button
                  type="button"
                  className="btn-edit-inline"
                  onClick={() => {
                    setPerfilForm(usuariaLogada);
                    setSecaoEditando(secaoEditando === 'sobre' ? null : 'sobre');
                  }}
                >
                  {secaoEditando === 'sobre' ? 'Cancelar' : 'Editar'}
                </button>
              </div>
              {secaoEditando === 'sobre' ? (
                <div className="form-stack">
                  <textarea
                    rows={3}
                    value={perfilForm.bio || ''}
                    onChange={(e) => setPerfilForm({ ...perfilForm, bio: e.target.value })}
                  />
                  <div>
                    <button
                      type="button"
                      className="btn-solid"
                      onClick={() => salvarAtualizacaoPerfil(perfilForm)}
                    >
                      Salvar
                    </button>
                  </div>
                </div>
              ) : (
                <p className="feed-desc">
                  {usuariaLogada.bio || 'Adicione um resumo sobre você e sua trajetória.'}
                </p>
              )}
            </div>

            {/* CALENDÁRIO REAL NAVEGÁVEL + LISTA AO LADO */}
            <div className="profile-section-card">
              <div className="eyebrow">AGENDA</div>
              <h3 style={{ marginTop: 0 }}>Meu calendário de workshops</h3>

              <div className="calendar-agenda-grid">
                <div className="mini-calendar-box">
                  <div className="calendar-nav-header">
                    <button
                      type="button"
                      className="calendar-arrow-btn"
                      aria-label="Mês anterior"
                      onClick={() => mudarMesCalendario(-1)}
                    >
                      ‹
                    </button>
                    <strong style={{ textTransform: 'capitalize' }}>{nomeMesAno}</strong>
                    <button
                      type="button"
                      className="calendar-arrow-btn"
                      aria-label="Próximo mês"
                      onClick={() => mudarMesCalendario(1)}
                    >
                      ›
                    </button>
                  </div>

                  <div className="calendar-weekdays">
                    <span>D</span>
                    <span>S</span>
                    <span>T</span>
                    <span>Q</span>
                    <span>Q</span>
                    <span>S</span>
                    <span>S</span>
                  </div>

                  <div className="calendar-days-grid">
                    {celulasCalendario.map((dia, idx) => {
                      if (!dia) {
                        return <div key={`vazio-${idx}`} className="calendar-day-cell empty" />;
                      }
                      const marcado = diasMarcadosNoMesAtual.has(dia);
                      return (
                        <div
                          key={dia}
                          className={`calendar-day-cell ${marcado ? 'has-event' : ''}`}
                        >
                          {dia}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="agenda-list-box">
                  <strong style={{ display: 'block', marginBottom: 8 }}>
                    Eventos marcados (dias e horários)
                  </strong>

                  {(dadosUsuaria.workshops || []).length === 0 ? (
                    <p className="feed-desc">
                      Nenhum workshop marcado ainda. Vá em <strong>Workshops</strong> para confirmar
                      presença.
                    </p>
                  ) : (
                    dadosUsuaria.workshops.map((w) => {
                      const dt = formatarDataWorkshop(w.dataInicio);
                      return (
                        <div key={w.id} className="agenda-list-item">
                          <div>
                            <strong style={{ fontSize: '0.88rem', display: 'block' }}>
                              {w.titulo}
                            </strong>
                            <small style={{ color: 'var(--accent-green)', fontWeight: 600 }}>
                              📅 {dt.completo} {dt.hora ? `às ${dt.hora}` : ''} · {w.formato}
                            </small>
                          </div>

                          <button
                            type="button"
                            className="btn-danger-subtle"
                            onClick={() => exigirLoginOuAlternar('workshops', w)}
                          >
                            Cancelar
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* CANDIDATURAS & CONEXÕES */}
            <div className="profile-section-card">
              <div className="two-col-cards">
                <div>
                  <h4>Candidaturas ({(dadosUsuaria.vagas || []).length})</h4>
                  {(dadosUsuaria.vagas || []).map((v) => {
                    const etapa = v.etapaAtual || 1;
                    return (
                      <div key={v.id} className="feed-row" style={{ alignItems: 'flex-start' }}>
                        <div style={{ flex: 1 }}>
                          <strong>{v.titulo}</strong>
                          <div className="feed-meta">
                            <span>{v.empresa}</span>
                          </div>
                          <div className="application-tracker">
                            {ETAPAS_CANDIDATURA.map((nomeEtapa, idx) => (
                              <span
                                key={nomeEtapa}
                                className={`step-pill ${idx + 1 <= etapa ? 'done' : ''}`}
                              >
                                {idx + 1 <= etapa ? `✓ ${nomeEtapa}` : nomeEtapa}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                          {isAdmin && (
                            <button
                              type="button"
                              className="btn-edit-inline"
                              onClick={() => avancarEtapaCandidaturaAdmin(v.id)}
                            >
                              Avançar etapa
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn-danger-subtle"
                            onClick={() => exigirLoginOuAlternar('vagas', v)}
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div>
                  <h4>Minhas conexões ({conexoesUsuario.length})</h4>
                  {conexoesUsuario.length === 0 ? (
                    <p className="feed-desc">
                      Nenhuma conexão adicionada ainda. Conecte-se na aba Comunidade!
                    </p>
                  ) : (
                    conexoesUsuario.map((c) => (
                      <div key={c.id} className="feed-row">
                        <div>
                          <strong>{c.nomeCompleto}</strong>
                          <div className="feed-meta">
                            <span>{c.tituloProfissional}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn-edit-inline"
                          onClick={() => {
                            setConexaoSelecionadaChat(c);
                            setChatDockAberto(true);
                            setChatMinimizado(false);
                          }}
                        >
                          Mensagem
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* JANELA DE MENSAGENS: BUSCA POR NOME APENAS ENTRE CONEXÕES */}
      {usuariaLogada && chatDockAberto && (
        <div className="floating-chat-dock">
          <div
            className="floating-chat-header"
            onClick={() => setChatMinimizado((prev) => !prev)}
          >
            <strong style={{ fontSize: '0.86rem' }}>
              {conexaoSelecionadaChat
                ? `Chat · ${conexaoSelecionadaChat.nomeCompleto}`
                : 'Mensagens (Conexões)'}
            </strong>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
                onClick={(e) => {
                  e.stopPropagation();
                  setChatMinimizado((prev) => !prev);
                }}
              >
                {chatMinimizado ? '▲' : '▼'}
              </button>
              <button
                type="button"
                style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
                onClick={(e) => {
                  e.stopPropagation();
                  setChatDockAberto(false);
                }}
              >
                ✕
              </button>
            </div>
          </div>

          {!chatMinimizado && (
            <div className="floating-chat-body">
              <div className="form-field">
                <input
                  type="text"
                  placeholder="Digite o nome de uma conexão..."
                  value={buscaConexaoNome}
                  onChange={(e) => setBuscaConexaoNome(e.target.value)}
                />
              </div>

              {buscaConexaoNome.trim().length > 0 && (
                <div style={{ backgroundColor: 'var(--bg-surface)', borderRadius: 6, padding: 6 }}>
                  {conexoesFiltradasPorNome.length === 0 ? (
                    <small style={{ color: 'var(--text-muted)' }}>
                      Nenhuma conexão encontrada com esse nome. Para falar com quem não é sua
                      conexão, abra o perfil dela.
                    </small>
                  ) : (
                    conexoesFiltradasPorNome.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        className="btn-edit-inline"
                        style={{ width: '100%', textAlign: 'left', marginBottom: 4 }}
                        onClick={() => {
                          setConexaoSelecionadaChat(c);
                          setBuscaConexaoNome('');
                        }}
                      >
                        {c.nomeCompleto}
                      </button>
                    ))
                  )}
                </div>
              )}

              {conexaoSelecionadaChat ? (
                <>
                  <div className="dm-messages-area">
                    {((dadosUsuaria.dms || {})[conexaoSelecionadaChat.id] || []).length === 0 ? (
                      <small style={{ color: 'var(--text-muted)' }}>
                        Envie uma mensagem para {conexaoSelecionadaChat.nomeCompleto}.
                      </small>
                    ) : (
                      ((dadosUsuaria.dms || {})[conexaoSelecionadaChat.id] || []).map((m) => (
                        <div key={m.id} className="dm-msg">
                          <div>{m.texto}</div>
                          <small style={{ fontSize: '0.68rem', opacity: 0.78 }}>{m.hora}</small>
                        </div>
                      ))
                    )}
                  </div>

                  <form onSubmit={enviarMensagemDm} style={{ display: 'flex', gap: 6 }}>
                    <input
                      type="text"
                      placeholder="Escreva uma mensagem..."
                      value={textoDm}
                      onChange={(e) => setTextoDm(e.target.value)}
                      style={{
                        flex: 1,
                        padding: '7px 10px',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 6,
                        fontSize: '0.83rem',
                      }}
                    />
                    <button type="submit" className="btn-solid">
                      Enviar
                    </button>
                  </form>
                </>
              ) : (
                <small style={{ color: 'var(--text-muted)' }}>
                  Digite o nome de alguém que você tenha conexão para abrir a conversa.
                </small>
              )}
            </div>
          )}
        </div>
      )}

      {/* RODAPÉ */}
      <footer className="site-footer">
        <div className="footer-inner">
          <div>
            <div className="footer-brand">
              <span className="brand-ada">Ada</span>
              <span className="brand-code">Code</span>
              <span className="brand-dot" aria-hidden="true" />
            </div>
            <p className="footer-text">{textosSite.rodapeDescricao}</p>
          </div>

          <div className="footer-col">
            <h4>OPORTUNIDADES</h4>
            <button type="button" onClick={() => setAbaAtiva('vagas')}>
              Vagas
            </button>
            <button type="button" onClick={() => setAbaAtiva('workshops')}>
              Workshops
            </button>
            <button type="button" onClick={() => setAbaAtiva('apadrinhamento')}>
              Apadrinhamento
            </button>
          </div>

          <div className="footer-col">
            <h4>REDE</h4>
            <button type="button" onClick={() => setAbaAtiva('comunidade')}>
              Comunidade
            </button>
            <button type="button" onClick={() => setAbaAtiva('ada')}>
              Quem somos nós
            </button>
          </div>
        </div>

        <div className="footer-copy">© 2026 AdaCode</div>
      </footer>
    </div>
  );
}

export default App;