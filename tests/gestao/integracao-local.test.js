import test from 'node:test';
import assert from 'node:assert/strict';
import { env } from 'node:process';
import { GestaoClienteDAO } from '../../src/dao/GestaoClienteDAO.js';

test('integração real local: fluxo administrativo e preservação acadêmica', {
  skip: !env.PRIMORA_GESTAO_TEST_TOKEN,
}, async () => {
  const baseUrl = 'https://localhost:7246';
  const opcoes = { baseUrl, origem: 'http://localhost:5173', desenvolvimento: true, token: env.PRIMORA_GESTAO_TEST_TOKEN };
  const dao = new GestaoClienteDAO(opcoes);
  const academico = async () => Promise.all(['/unidades','/clientes'].map(async rota => {
    const response = await fetch(baseUrl + rota, {headers:{Authorization:"Bearer "+env.PRIMORA_GESTAO_TEST_TOKEN}});
    assert.equal(response.status, 200);
    return response.json();
  }));
  const antes = await academico();
  const nome = '[Teste Etapa 3] ' + crypto.randomUUID();
  let cadastro;
  try {
    const pagina = await dao.listar({ tamanhoPagina: 1 });
    assert.equal(pagina.itens.length, 1);
    cadastro = await dao.criar({ nome, tenantId: 'vetor-sul', email: null, telefone: null });
    assert.equal(cadastro.ativo, true);
    assert.deepEqual(await dao.buscarPorId(cadastro.id), cadastro);
    const editado = await dao.editar(cadastro.id, { nome: nome + ' editado', tenantId: cadastro.tenantId,
      email: 'demo@example.com', telefone: '11999990000', versaoEdicao: cadastro.versaoEdicao });
    await assert.rejects(dao.alterarStatus(cadastro.id, false, cadastro.versaoEdicao), erro => erro.status === 409);
    cadastro = editado;
    cadastro = await dao.alterarStatus(cadastro.id, false, cadastro.versaoEdicao);
    assert.equal(cadastro.ativo, false);
    cadastro = await dao.alterarStatus(cadastro.id, true, cadastro.versaoEdicao);
    assert.equal(cadastro.ativo, true);
    const filtrado = await dao.listar({ nome, tenantId: 'vetor-sul', ativo: true });
    assert.equal(filtrado.total, 1);
    assert.equal(filtrado.itens[0].id, cadastro.id);
    assert.equal((await dao.listar({ nome: crypto.randomUUID() })).total, 0);
    await assert.rejects(dao.criar({ nome: '', tenantId: 'vetor-sul' }), erro => erro.status === 400);
    await assert.rejects(dao.buscarPorId(crypto.randomUUID()), erro => erro.status === 404);
    await assert.rejects(new GestaoClienteDAO({ ...opcoes, token: 'invalido' }).listar(), erro => erro.status === 401);
    if (env.PRIMORA_GESTAO_NEGADO_TOKEN) {
      await assert.rejects(new GestaoClienteDAO({ ...opcoes, token: env.PRIMORA_GESTAO_NEGADO_TOKEN }).listar(), erro => erro.status === 403);
    }
    assert.deepEqual(await academico(), antes);
  } finally {
    if (cadastro) {
      const atual = await dao.buscarPorId(cadastro.id);
      if (atual.ativo) await dao.alterarStatus(atual.id, false, atual.versaoEdicao);
    }
  }
});

