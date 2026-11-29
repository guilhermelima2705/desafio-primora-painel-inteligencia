export function encerrarSessao(atual, motivo = '', tokenEsperado) {
  if (tokenEsperado !== undefined && atual.token !== tokenEsperado) return atual;
  return { token:'',id:atual.id+1,usuario:null,expiraEm:0,motivo };
}

export function sessaoExpirada(sessao, agora = Date.now()) {
  return Boolean(sessao.token) && (!Number.isFinite(sessao.expiraEm) || agora >= sessao.expiraEm);
}

