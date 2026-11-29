import test from 'node:test';
import assert from 'node:assert/strict';
import { encerrarSessao,sessaoExpirada } from '../../src/api/sessao.js';

const atual={token:'sessao-em-memoria',id:2,usuario:{nome:'operador'},expiraEm:5000,motivo:''};
test('logout remove token e identificação e inicia nova sessão vazia',()=>{
  const resultado=encerrarSessao(atual);
  assert.equal(resultado.token,'');
  assert.equal(resultado.usuario,null);
  assert.equal(resultado.expiraEm,0);
  assert.equal(resultado.id,3);
  assert.equal(atual.token,'sessao-em-memoria');
});

test('expiração ocorre no instante do vencimento e preserva a mensagem',()=>{
  assert.equal(sessaoExpirada(atual,4999),false);
  assert.equal(sessaoExpirada(atual,5000),true);
  assert.equal(sessaoExpirada({...atual,expiraEm:NaN},100),true);
  const resultado=encerrarSessao(atual,'Sua sessão expirou. Entre novamente.',atual.token);
  assert.match(resultado.motivo,/expirou/);
  assert.equal(resultado.token,'');
});

test('resposta atrasada de sessão anterior não encerra um novo login',()=>{
  assert.equal(encerrarSessao(atual,'expirada','token-de-outra-sessao'),atual);
});

