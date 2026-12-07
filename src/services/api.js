import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8080/api',
  timeout: 15000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ECONNABORTED') {
      error.mensagemUsuario = 'A resposta do servidor demorou demais. Tente novamente.';
    } else if (!error.response) {
      error.mensagemUsuario =
        'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.';
    }
    return Promise.reject(error);
  }
);

export default api;