import { gestaoDisponivel } from './gestaoConfig.js';

export function validarSessao(dados, agora = Date.now()) {
  const expiraEm = Date.parse(dados?.expiraEm);
  if (typeof dados?.accessToken !== 'string' || !dados.accessToken ||
      !Number.isFinite(expiraEm) || expiraEm <= agora || typeof dados.usuario?.nome !== 'string')
    throw new Error('Não foi possível iniciar a sessão. Tente entrar novamente.');
  return { token: dados.accessToken, expiraEm, usuario: dados.usuario };
}

export async function efetuarLogin(usuario, senha, {
  signal, baseUrl = import.meta.env?.VITE_API_BASE_URL, ...ambiente
} = {}) {
  if (!gestaoDisponivel({ baseUrl, ...ambiente }))
    throw new Error('O acesso de demonstração está disponível somente no ambiente local.');
  let resposta;
  try {
    resposta = await fetch(new URL('/auth/login',baseUrl), {
      method:'POST', signal, credentials:'omit', cache:'no-store', redirect:'error',
      headers:{'Content-Type':'application/json'}, body:JSON.stringify({usuario:usuario.trim(),senha}),
    });
  } catch {
    signal?.throwIfAborted();
    throw new Error('Não foi possível conectar ao serviço. Tente novamente.');
  }
  if (!resposta.ok) {
    const erro = new Error(resposta.status === 401 ? 'Usuário ou senha inválidos.'
      : resposta.status === 429 ? 'Muitas tentativas. Aguarde um minuto e tente novamente.'
      : 'Não foi possível entrar. Tente novamente.');
    erro.status = resposta.status;
    throw erro;
  }
  let dados;
  try { dados = await resposta.json(); }
  catch { throw new Error('O serviço retornou uma resposta inválida. Tente novamente.'); }
  return validarSessao(dados);
}

