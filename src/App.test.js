import { act, fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';
import api from './services/api';

jest.mock('./services/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn((rota) =>
      Promise.resolve({ data: rota === '/configuracoes/site' ? {} : [] })
    ),
    post: jest.fn(() => Promise.resolve({ data: {} })),
    put: jest.fn(() => Promise.resolve()),
    delete: jest.fn(() => Promise.resolve()),
  },
}));

beforeEach(() => {
  localStorage.clear();
  api.get.mockImplementation((rota) =>
    Promise.resolve({ data: rota === '/configuracoes/site' ? {} : [] })
  );
  api.post.mockImplementation(() => Promise.resolve({ data: {} }));
});

test('renderiza a página inicial da AdaCode', () => {
  render(<App />);
  expect(screen.getByText(/Sua próxima porta/i)).toBeInTheDocument();
  expect(screen.getByRole('navigation', { name: /navegação principal/i })).toBeInTheDocument();
});

test('abre o menu hambúrguer e fecha após selecionar uma página', () => {
  render(<App />);

  const botaoMenu = screen.getByRole('button', { name: 'Abrir menu' });
  fireEvent.click(botaoMenu);
  expect(botaoMenu).toHaveAttribute('aria-expanded', 'true');

  const navegacao = screen.getByRole('navigation', { name: /navegação principal/i });
  expect(navegacao).toHaveClass('menu-open');
  fireEvent.click(within(navegacao).getByRole('button', { name: 'Comunidade' }));

  expect(navegacao).not.toHaveClass('menu-open');
  expect(screen.getByRole('button', { name: 'Abrir menu' })).toHaveAttribute(
    'aria-expanded',
    'false'
  );
});

test('alterna e persiste o tema noturno', () => {
  const { container } = render(<App />);

  fireEvent.click(screen.getByRole('button', { name: 'Ativar tema noturno' }));
  expect(container.querySelector('.page-shell')).toHaveClass('tema-escuro');
  expect(localStorage.getItem('adacode_tema')).toBe('escuro');

  fireEvent.click(screen.getByRole('button', { name: 'Ativar tema claro' }));
  expect(container.querySelector('.page-shell')).not.toHaveClass('tema-escuro');
  expect(localStorage.getItem('adacode_tema')).toBe('claro');
});

test('exibe o botão sair no final do menu e encerra a sessão', () => {
  localStorage.setItem(
    'adacode_user',
    JSON.stringify({
      id: 'membra-1',
      email: 'membra@example.com',
      nomeCompleto: 'Membra Ada',
    })
  );
  render(<App />);

  fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }));
  const navegacao = screen.getByRole('navigation', { name: /navegação principal/i });
  const links = within(navegacao).getAllByRole('button');
  const sair = links[links.length - 1];
  expect(sair).toHaveTextContent('Sair');
  expect(sair).toHaveClass('mobile-menu-logout');

  fireEvent.click(sair);
  expect(screen.queryByRole('button', { name: 'Sair', hidden: true })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Abrir menu' })).toHaveAttribute(
    'aria-expanded',
    'false'
  );
});

test('abre o formulário de cadastro', () => {
  render(<App />);

  fireEvent.click(screen.getAllByRole('button', { name: /fazer parte/i })[0]);

  expect(screen.getByRole('heading', { name: /criar conta/i })).toBeInTheDocument();
  expect(screen.getByLabelText(/e-mail/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/criar senha forte/i)).toBeInTheDocument();
});

test('mostra erro ao usar senha fraca', () => {
  render(<App />);

  fireEvent.click(screen.getAllByRole('button', { name: /fazer parte/i })[0]);
  fireEvent.change(screen.getByLabelText(/e-mail/i), {
    target: { value: 'maria@example.com' },
  });
  fireEvent.change(screen.getByLabelText(/criar senha forte/i), {
    target: { value: 'fraca' },
  });
  fireEvent.change(screen.getByLabelText(/confirmar senha/i), {
    target: { value: 'fraca' },
  });
  fireEvent.click(screen.getByRole('button', { name: /criar conta/i }));

  expect(screen.getByText(/senha deve ter pelo menos 8 caracteres/i)).toBeInTheDocument();
});

test('consolida perfis duplicados e mantém a foto no perfil visitado', async () => {
  api.get.mockImplementation((rota) =>
    Promise.resolve({
      data:
        rota === '/usuarias'
          ? [
              { id: 'membra-sem-foto', nomeCompleto: 'Ana Pessoa', bio: 'Perfil completo' },
              {
                id: 'membra-com-foto',
                nomeCompleto: 'Ana Pessoa',
                fotoPerfil: 'data:image/png;base64,abc',
                tituloProfissional: 'Desenvolvedora',
              },
            ]
          : rota === '/configuracoes/site'
          ? {}
          : [],
    })
  );

  render(<App />);
  fireEvent.click(
    within(screen.getByRole('navigation', { name: /navegação principal/i })).getByRole(
      'button',
      { name: 'Comunidade' }
    )
  );

  const avatar = await screen.findByRole('img', { name: 'Ana Pessoa' });
  expect(screen.getAllByRole('img', { name: 'Ana Pessoa' })).toHaveLength(1);
  fireEvent.click(avatar);

  expect(await screen.findByRole('heading', { name: 'Ana Pessoa' })).toBeInTheDocument();
  expect(screen.getAllByRole('img', { name: 'Ana Pessoa' })).toHaveLength(1);
});

test('usa a foto de demonstração quando o perfil da API não tem imagem', async () => {
  api.get.mockImplementation((rota) =>
    Promise.resolve({
      data:
        rota === '/usuarias'
          ? [{ id: 'camila-api', nomeCompleto: 'Camila Ferreira', bio: 'Perfil da API' }]
          : rota === '/configuracoes/site'
          ? {}
          : [],
    })
  );

  render(<App />);
  fireEvent.click(
    within(screen.getByRole('navigation', { name: /navegação principal/i })).getByRole(
      'button',
      { name: 'Comunidade' }
    )
  );

  const avatars = await screen.findAllByRole('img', { name: 'Camila Ferreira' });
  const avatar = avatars.find((elemento) => elemento.closest('.mini-member-row'));
  expect(avatar).toBeInTheDocument();
  expect(avatar).toHaveAttribute('src', expect.stringContaining('images.unsplash.com'));
  fireEvent.click(avatar);
  expect(await screen.findByRole('heading', { name: 'Camila Ferreira' })).toBeInTheDocument();
});

test('abre a caixa de entrada e diferencia remetente e destinatária', async () => {
  const mensagens = [
    {
      id: 'msg-recebida',
      texto: 'Oi, tudo bem?',
      hora: '10:15',
      remetenteId: 'membra-2',
      remetenteNome: 'Ana Perfil',
    },
    {
      id: 'msg-enviada',
      texto: 'Tudo sim!',
      hora: '10:16',
      remetenteId: 'admin-1',
      remetenteNome: 'Admin Ada',
    },
  ];
  localStorage.setItem(
    'adacode_user',
    JSON.stringify({ id: 'admin-1', email: 'admin@example.com', nomeCompleto: 'Admin Ada' })
  );
  localStorage.setItem(
    'adacode_dados_usuaria',
    JSON.stringify({
      conexoes: [{ id: 'membra-2', nomeCompleto: 'Ana Perfil' }],
      solicitacoesEnviadas: [],
      solicitacoesRecebidas: [],
      notificacoes: [],
      vagas: [],
      workshops: [],
      programas: [],
      dms: { 'membra-2': mensagens },
    })
  );
  api.get.mockImplementation((rota) =>
    Promise.resolve({
      data:
        rota === '/mensagens/membra-2'
          ? mensagens
          : rota === '/configuracoes/site'
          ? {}
          : [],
    })
  );

  const { container } = render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /mensagens com conexões/i }));

  fireEvent.click(await screen.findByText('Ana Perfil'));
  expect(await screen.findByText('Oi, tudo bem?')).toBeInTheDocument();
  expect(screen.getByText('Tudo sim!')).toBeInTheDocument();
  expect(container.querySelector('.dm-message-row.incoming')).toHaveTextContent('10:15');
  expect(container.querySelector('.dm-message-row.outgoing')).toHaveTextContent('Admin Ada');
});

test('admin edita textos e títulos de workshops sem alterar perfis', async () => {
  localStorage.setItem(
    'adacode_user',
    JSON.stringify({
      id: 'admin-1',
      email: 'admin@example.com',
      nomeCompleto: 'Admin Ada',
      papel: 'ADMIN',
    })
  );

  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Editar site' }));
  fireEvent.click(screen.getByRole('button', { name: 'Editar capa' }));
  expect(screen.getByLabelText('Layout geral')).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Título — parte 1'), {
    target: { value: 'Uma nova porta ' },
  });
  expect(JSON.parse(localStorage.getItem('adacode_textos')).tituloCapaParte1).toBe(
    'Uma nova porta '
  );

  fireEvent.click(
    within(screen.getByRole('navigation', { name: /navegação principal/i })).getByRole(
      'button',
      { name: 'Workshops' }
    )
  );
  fireEvent.click(screen.getAllByRole('button', { name: /Editar workshop/ })[0]);

  const campoTitulo = screen.getByLabelText('Título');
  fireEvent.change(campoTitulo, { target: { value: 'Workshop atualizado' } });
  fireEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }));

  expect(await screen.findByText('Workshop atualizado')).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('adacode_workshops_editados'))['ws-1'].titulo).toBe(
    'Workshop atualizado'
  );
});

test('admin edita um texto direto pelo ícone de lápis', async () => {
  localStorage.setItem(
    'adacode_user',
    JSON.stringify({
      id: 'admin-1',
      email: 'admin@example.com',
      nomeCompleto: 'Admin Ada',
      papel: 'ADMIN',
    })
  );

  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Editar site' }));

  const titulo = screen.getByRole('heading', { name: /Sua próxima porta/ });
  fireEvent.click(within(titulo.parentElement).getByRole('button', { name: 'Editar texto' }));
  fireEvent.change(screen.getByLabelText('Editar texto do site'), {
    target: { value: 'Uma comunidade para mulheres em tecnologia.' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Salvar texto' }));

  expect(
    await screen.findByRole('heading', { name: 'Uma comunidade para mulheres em tecnologia.' })
  ).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('adacode_textos')).tituloCapaCompleto).toBe(
    'Uma comunidade para mulheres em tecnologia.'
  );
});

test('mantém a sessão admin quando a verificação inicial termina depois do login', async () => {
  let rejeitarVerificacaoSessao;
  api.get.mockImplementation((rota) =>
    rota === '/auth/me'
      ? new Promise((_, reject) => {
          rejeitarVerificacaoSessao = reject;
        })
      : Promise.resolve({ data: rota === '/configuracoes/site' ? {} : [] })
  );
  api.post.mockImplementation((rota) =>
    Promise.resolve({
      data:
        rota === '/auth/login'
          ? {
              user: {
                id: 'admin-login',
                email: 'admin@example.com',
                name: 'Admin Ada',
                role: 'ADMIN',
              },
            }
          : {},
    })
  );

  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
  fireEvent.change(screen.getByLabelText('E-mail'), {
    target: { value: 'admin@example.com' },
  });
  fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'Senha-segura-1!' } });
  fireEvent.click(screen.getAllByRole('button', { name: 'Entrar' })[1]);

  expect(await screen.findByRole('button', { name: /Meu perfil/ })).toBeInTheDocument();
  await act(async () => {
    rejeitarVerificacaoSessao({ response: { status: 401 } });
  });

  expect(screen.getByRole('button', { name: 'Editar site' })).toBeInTheDocument();
});
