import { encerrarSessao,sessaoExpirada } from '../api/sessao.js';
import { useCallback, useEffect, useState } from 'react';
import { GestaoSessao } from '../api/gestaoSessao.js';

export default function GestaoSessaoProvider({ children }) {
  const [sessao, setSessao] = useState({ token:'', id:0, usuario:null, expiraEm:0, motivo:'' });
  const entrar = useCallback(dados => setSessao(atual => ({ ...dados,id:atual.id+1,motivo:'' })), []);
  const sair = useCallback(() => setSessao(atual => encerrarSessao(atual)), []);
  const onNaoAutorizado = useCallback(() => setSessao(atual => encerrarSessao(atual,'Sua sessão expirou. Entre novamente.',sessao.token)), [sessao.token]);

  useEffect(() => {
    if (!sessao.token) return;
    const verificar = () => { if (sessaoExpirada(sessao)) onNaoAutorizado(); };
    const timer = setTimeout(onNaoAutorizado,Math.max(0,sessao.expiraEm-Date.now()));
    window.addEventListener('focus',verificar);
    document.addEventListener('visibilitychange',verificar);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('focus',verificar);
      document.removeEventListener('visibilitychange',verificar);
    };
  }, [sessao,onNaoAutorizado]);

  return <GestaoSessao.Provider value={{ token:sessao.token,sessaoId:sessao.id,usuario:sessao.usuario,
    expiraEm:sessao.expiraEm,motivo:sessao.motivo,entrar,sair,onNaoAutorizado }}>{children}</GestaoSessao.Provider>;
}

