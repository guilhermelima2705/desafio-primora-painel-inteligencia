import { sessaoExpirada } from '../api/sessao.js';
import { Navigate, Outlet } from 'react-router';
import { useGestaoSessao } from '../api/gestaoSessao.js';
import { GESTAO_HABILITADA } from '../api/gestaoConfig.js';

export default function RotaProtegida() {
  const sessao = useGestaoSessao();
  return GESTAO_HABILITADA && (!sessao.token || sessaoExpirada(sessao)) ? <Navigate to="/login" replace /> : <Outlet />;
}

