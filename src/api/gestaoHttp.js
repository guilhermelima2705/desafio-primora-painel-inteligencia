import { gestaoDisponivel } from './gestaoConfig.js';

export function formatoTokenValido(token) {
  return typeof token === 'string' && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token.trim());
}

const mensagens = {
  400: 'Confira os campos informados.',
  401: 'Sessão ausente ou expirada. Entre novamente.',
  403: 'Seu acesso não permite esta operação ou unidade.',
  404: 'Cadastro não encontrado ou gestão local desabilitada.',
  409: 'Este cadastro foi alterado. Recarregue a versão atual antes de salvar novamente.',
};

export class ErroGestao extends Error {
  constructor(status, mensagem) {
    super(mensagem);
    this.name = 'ErroGestao';
    this.status = status;
  }
}

export async function requisicaoGestao(caminho, { token, method = 'GET', dados, signal, onNaoAutorizado,
  baseUrl = import.meta.env?.VITE_API_BASE_URL, ...ambiente } = {}) {
  if (!gestaoDisponivel({ baseUrl, ...ambiente })) throw new ErroGestao(0, 'A gestão está disponível somente na demonstração local com API HTTPS local.');
  if (!token?.trim()) throw new ErroGestao(401, mensagens[401]);
  if (!formatoTokenValido(token)) throw new ErroGestao(401, 'Cole somente o código do token gerado pelo script, sem comandos ou mensagens do terminal.');
  let resposta;
  try {
    resposta = await fetch(new URL(caminho, baseUrl), {
      method, signal, credentials: 'omit', cache: 'no-store', redirect: 'error',
      headers: { Authorization: `Bearer ${token.trim()}`, ...(dados === undefined ? {} : { 'Content-Type': 'application/json' }) },
      ...(dados === undefined ? {} : { body: JSON.stringify(dados) }),
    });
  } catch {
    signal?.throwIfAborted();
    throw new ErroGestao(0, 'Não foi possível conectar à API local. Confira se ela está iniciada e tente novamente.');
  }
  if (!resposta.ok) {
    if (resposta.status === 401) onNaoAutorizado?.();
    throw new ErroGestao(resposta.status, mensagens[resposta.status] ?? 'O servidor não conseguiu concluir a operação. Tente novamente.');
  }
  try { return await resposta.json(); }
  catch {
    signal?.throwIfAborted();
    throw new ErroGestao(0, 'A API retornou uma resposta inválida.');
  }
}

