import { buscarLista } from '../../src/api/http.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { efetuarLogin, validarSessao } from '../../src/api/login.js';

const opcoes={desenvolvimento:true,origem:'http://localhost:5173',baseUrl:'https://localhost:7246'};
const dados={accessToken:'cabecalho.payload.assinatura',tokenType:'Bearer',
  expiraEm:new Date(Date.now()+3600000).toISOString(),usuario:{nome:'operador-teste',perfil:'Administrador',unidades:['vetor-sul']}};

test('login envia credenciais somente à API HTTPS local e retorna sessão em memória',async t=>{
  const fetch=t.mock.method(globalThis,'fetch',async()=>Response.json(dados));
  const sessao=await efetuarLogin(' operador-teste ','senha-de-teste',opcoes);
  assert.equal(sessao.token,dados.accessToken);
  const [url,init]=fetch.mock.calls[0].arguments;
  assert.equal(url.href,'https://localhost:7246/auth/login');
  assert.equal(init.method,'POST');
  assert.deepEqual(JSON.parse(init.body),{usuario:'operador-teste',senha:'senha-de-teste'});
  assert.equal(init.credentials,'omit');
  assert.equal(init.cache,'no-store');
  assert.equal(init.redirect,'error');
});

for(const status of [400,401,403,429,500]){
  test('login trata HTTP '+status+' sem repetir senha',async t=>{
    const fetch=t.mock.method(globalThis,'fetch',async()=>Response.json({detail:'informação interna'},{status}));
    await assert.rejects(efetuarLogin('teste','senha-de-teste',opcoes),
      error=>error.status===status&&!error.message.includes('informação interna'));
    assert.equal(fetch.mock.callCount(),1);
  });
}

test('login bloqueia destinos remotos e builds de produção antes de transmitir',async t=>{
  const fetch=t.mock.method(globalThis,'fetch',()=>{throw new Error('não chamar');});
  for(const alteracao of [{desenvolvimento:false},{baseUrl:'https://api.example'},{baseUrl:'http://localhost:7246'}])
    await assert.rejects(efetuarLogin('teste','senha-de-teste',{...opcoes,...alteracao}));
  assert.equal(fetch.mock.callCount(),0);
});

test('sessão expirada ou resposta incompleta é rejeitada',()=>{
  for(const valor of [{},{...dados,expiraEm:'invalido'},{...dados,expiraEm:new Date(0).toISOString()},{...dados,usuario:null}])
    assert.throws(()=>validarSessao(valor));
});

test('falha de rede não expõe a senha',async t=>{
  t.mock.method(globalThis,'fetch',()=>{throw new TypeError('fetch failed');});
  await assert.rejects(efetuarLogin('teste','senha-de-teste',opcoes),/conectar/);
});

test('JSON inválido não inicia sessão',async t=>{
  t.mock.method(globalThis,'fetch',async()=>new Response('{'));
  await assert.rejects(efetuarLogin('teste','senha-de-teste',opcoes),/resposta inválida/);
});

test('login cancelado não continua a navegação',async t=>{
  const controller=new AbortController();
  controller.abort();
  t.mock.method(globalThis,'fetch',async(_,{signal})=>signal.throwIfAborted());
  await assert.rejects(efetuarLogin('teste','senha-de-teste',{...opcoes,signal:controller.signal}),{name:'AbortError'});
});


test('consultas acadêmicas locais enviam sessão e encerram acesso ao receber 401',async t=>{
  let encerramentos=0;
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    assert.equal(init.headers.Authorization,'Bearer cabecalho.payload.assinatura');
    assert.equal(init.redirect,'error');
    return new Response(null,{status:401});
  });
  await assert.rejects(buscarLista('/unidades',{...opcoes,token:dados.accessToken,onNaoAutorizado:()=>encerramentos++}),
    error=>error.status===401);
  assert.equal(encerramentos,1);
});

test('consultas acadêmicas não enviam JWT local para outro destino',async t=>{
  const fetch=t.mock.method(globalThis,'fetch',()=>{throw new Error('não chamar');});
  await assert.rejects(buscarLista('/unidades',{...opcoes,baseUrl:'https://api.example',token:dados.accessToken}));
  assert.equal(fetch.mock.callCount(),0);
});