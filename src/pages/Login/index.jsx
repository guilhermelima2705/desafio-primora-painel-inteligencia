import { sessaoExpirada } from '../../api/sessao.js';
import { useEffect, useRef, useState } from 'react';
import { Alert, Button, Form, Input } from 'antd';
import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { Navigate, useNavigate } from 'react-router';
import logo from '../../assets/primora-logo.png';
import { efetuarLogin } from '../../api/login.js';
import { useGestaoSessao } from '../../api/gestaoSessao.js';
import { GESTAO_HABILITADA } from '../../api/gestaoConfig.js';
import './login.css';

export default function Login() {
  const { token,expiraEm,entrar,motivo } = useGestaoSessao();
  const navigate=useNavigate();
  const [form]=Form.useForm();
  const [erro,setErro]=useState('');
  const [carregando,setCarregando]=useState(false);
  const trava=useRef(false);
  const requisicao=useRef(null);
  useEffect(()=>()=>requisicao.current?.abort(),[]);
  if (!GESTAO_HABILITADA) return <Navigate to="/" replace />;
  if (token && !sessaoExpirada({token,expiraEm})) return <Navigate to="/gestao-clientes" replace />;
  const autenticar=async ({usuario,senha})=>{
    if (trava.current) return;
    trava.current=true;
    setCarregando(true);
    setErro('');
    const controller=new AbortController();
    requisicao.current=controller;
    try {
      const sessao=await efetuarLogin(usuario,senha,{signal:controller.signal});
      if(controller.signal.aborted) return;
      form.resetFields(['senha']);
      entrar(sessao);
      navigate('/gestao-clientes',{replace:true});
    } catch(error) {
      if(!controller.signal.aborted) setErro(error.message);
    } finally { trava.current=false; setCarregando(false); }
  };
  return <main className="login-page">
    <section className="login-intro" aria-label="Primora">
      <div className="login-logo"><img src={logo} alt="Primora — Soluções em Tecnologia" /></div>
      <span className="login-eyebrow">PAINEL DE INTELIGÊNCIA</span>
      <h1>Informação que aproxima.<br/>Decisões que transformam.</h1>
      <p>Uma visão integrada dos seus clientes, unidades e oportunidades.</p>
      <span className="login-projeto">Projeto Integrador · Primora</span>
    </section>
    <section className="login-area">
      <div className="login-card">
        <span className="eyebrow">BEM-VINDO À PRIMORA</span>
        <h2>Entre na sua conta</h2>
        <p className="login-description">Acesse o painel e acompanhe seus clientes.</p>
        {(erro || motivo) && <Alert type={erro ? 'error' : 'warning'} showIcon title={erro || motivo} />}
        <Form name="login-primora" form={form} layout="vertical" onFinish={autenticar} disabled={carregando} initialValues={{usuario:'admin'}}>
          <Form.Item label="Usuário" name="usuario" rules={[{required:true,whitespace:true,message:'Informe seu usuário.'},{max:100}]}>
            <Input prefix={<UserOutlined/>} autoComplete="username" maxLength={100} placeholder="Seu usuário" size="large"/>
          </Form.Item>
          <Form.Item label="Senha" name="senha" rules={[{required:true,message:'Informe sua senha.'},{max:256}]}>
            <Input.Password prefix={<LockOutlined/>} autoComplete="current-password" maxLength={256} placeholder="Sua senha" size="large"/>
          </Form.Item>
          <Button type="primary" htmlType="submit" block size="large" loading={carregando}>Entrar</Button>
        </Form>
        <p className="login-footer">Acesso ao ambiente de demonstração</p>
      </div>
      <footer>Primora · Inteligência para o relacionamento com clientes</footer>
    </section>
  </main>;
}

