export const lerJsonSeguro = (chave, valorPadrao) => {
  try {
    const valor = localStorage.getItem(chave);
    if (valor === null) return valorPadrao;

    const parsed = JSON.parse(valor);
    return parsed === null ? valorPadrao : parsed;
  } catch (error) {
    localStorage.removeItem(chave);
    return valorPadrao;
  }
};

export const lerStringSegura = (chave, valorPadrao = null) => {
  try {
    return localStorage.getItem(chave) || valorPadrao;
  } catch (error) {
    return valorPadrao;
  }
};

export const salvarJsonSeguro = (chave, valor) => {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
    return true;
  } catch (error) {
    return false;
  }
};

export const salvarStringSegura = (chave, valor) => {
  try {
    if (valor === null || valor === undefined) {
      localStorage.removeItem(chave);
    } else {
      localStorage.setItem(chave, valor);
    }
    return true;
  } catch (error) {
    return false;
  }
};

export const removerItemSeguro = (chave) => {
  try {
    localStorage.removeItem(chave);
  } catch (error) {
    // O navegador pode bloquear o localStorage em contextos privados/restritos.
  }
};
