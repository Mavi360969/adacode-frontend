import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

jest.mock('./services/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn(() => Promise.resolve({ data: [] })),
    post: jest.fn(),
    put: jest.fn(() => Promise.resolve()),
  },
}));

beforeEach(() => {
  localStorage.clear();
});

test('renderiza a página inicial da AdaCode', () => {
  render(<App />);
  expect(screen.getByText(/Sua próxima porta/i)).toBeInTheDocument();
  expect(screen.getByRole('navigation', { name: /navegação principal/i })).toBeInTheDocument();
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
