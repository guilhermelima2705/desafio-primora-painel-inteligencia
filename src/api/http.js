import { gestaoDisponivel } from './gestaoConfig.js';
export async function buscarLista(caminho, {
  signal, token, onNaoAutorizado,
  baseUrl = import.meta.env?.VITE_API_BASE_URL, ...ambiente
} = {}) {
  const base = baseUrl?.trim().replace(/\/+$/, '');
  if (!base) throw new Error('Configure VITE_API_BASE_URL para acessar a API.');

  let resposta;
  try {
    if (token && !gestaoDisponivel({baseUrl,...ambiente})) throw new Error('A sessão local não pode ser enviada para este destino.');
    resposta = await fetch(`${base}${caminho}`, { signal, ...(token ? { headers:{Authorization:`Bearer ${token}`},credentials:'omit',cache:'no-store',redirect:'error' } : {}) });
  } catch (erro) {
    signal?.throwIfAborted();
    throw new Error('Não foi possível conectar à API.', { cause: erro });
  }
  if (!resposta.ok) {
    if (resposta.status === 401) onNaoAutorizado?.();
    const erro=new Error(`A API respondeu com HTTP ${resposta.status}.`);
    erro.status=resposta.status;
    throw erro;
  }

  let itens;
  try {
    itens = await resposta.json();
  } catch (erro) {
    signal?.throwIfAborted();
    throw new Error('A API retornou um JSON inválido.', { cause: erro });
  }
  if (!Array.isArray(itens)) throw new Error('A API retornou um formato inesperado.');

  return { itens, geradoEm: resposta.headers.get('X-Dataset-Gerado-Em') };
}
