import { UnidadeDAO } from '../../src/dao/UnidadeDAO.js';
import { ClienteDAO } from '../../src/dao/ClienteDAO.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { env } from 'node:process';
import { efetuarLogin } from '../../src/api/login.js';
import { GestaoClienteDAO } from '../../src/dao/GestaoClienteDAO.js';

test('login real local emite sessão, libera CRUD e consultas acadêmicas', {skip:!env.PRIMORA_LOGIN_TEST_SENHA},async()=>{
  const config={desenvolvimento:true,origem:'http://localhost:5173',baseUrl:'https://localhost:7246'};
  const sessao=await efetuarLogin(env.PRIMORA_LOGIN_TEST_USUARIO,env.PRIMORA_LOGIN_TEST_SENHA,config);
  assert.ok(sessao.expiraEm>Date.now());
  assert.equal(sessao.usuario.perfil,'Administrador');
  const dao=new GestaoClienteDAO({...config,token:sessao.token});
  assert.ok((await dao.listar()).total>=3);
  assert.equal((await new UnidadeDAO({...config,token:sessao.token}).listar()).length,4);
  assert.equal((await new ClienteDAO({...config,token:sessao.token}).listar()).length,3);
  for(const [rota,quantidade] of [['/unidades',4],['/clientes',3]]){
    const anonimo=await fetch(config.baseUrl+rota);
    assert.equal(anonimo.status,401);
    const autorizado=await fetch(config.baseUrl+rota,{headers:{Authorization:'Bearer '+sessao.token}});
    assert.equal(autorizado.status,200);
    assert.equal((await autorizado.json()).length,quantidade);
  }
});

