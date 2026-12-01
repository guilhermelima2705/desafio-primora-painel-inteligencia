import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import GestaoSessaoProvider from '../components/GestaoSessaoProvider';
import RotaProtegida from '../components/RotaProtegida';
import { GESTAO_HABILITADA } from '../api/gestaoConfig.js';
import AppLayout from '../components/layout/AppLayout';
import VisaoGeral from '../pages/VisaoGeral';
import Comparativo from '../pages/Comparativo';
import HistoricoClientes from '../pages/HistoricoClientes';
const GestaoClientes=lazy(()=>import('../pages/GestaoClientes'));
const Login=lazy(()=>import('../pages/Login'));

export default function AppRoutes() {
  return <GestaoSessaoProvider><BrowserRouter><Routes>
    {GESTAO_HABILITADA && <Route path="/login" element={<Suspense fallback={<p role="status">Carregando…</p>}><Login/></Suspense>}/>}
    <Route element={<RotaProtegida/>}>
      <Route element={<AppLayout/>}>
        <Route path="/" element={<VisaoGeral/>}/>
        {GESTAO_HABILITADA && <Route path="/gestao-clientes" element={<Suspense fallback={<p role="status">Carregando Gestão de Clientes…</p>}><GestaoClientes/></Suspense>}/>}
        <Route path="/comparativo" element={<Comparativo/>}/>
        <Route path="/historico-clientes" element={<HistoricoClientes/>}/>
        <Route path="*" element={<Navigate to={GESTAO_HABILITADA ? '/gestao-clientes' : '/'} replace/>}/>
      </Route>
    </Route>
  </Routes></BrowserRouter></GestaoSessaoProvider>;
}
