import test from 'node:test';
import assert from 'node:assert/strict';
import { navegarParaHistorico } from '../../src/pages/GestaoClientes/historico.js';
import { ClienteDAO } from '../../src/dao/ClienteDAO.js';
import { readFile } from 'node:fs/promises';

const cadastro = { historico: { clienteId: 'cliente-1', tenantId: 'unidade-1' } };
const cliente = { id: 'cliente-1', tenantId: 'unidade-1' };

for (const motivo of ['saída da página', 'encerramento da sessão', 'substituição da sessão']) {
  test('Histórico descarta resposta pendente após ' + motivo, async () => {
    const controller = new AbortController();
    let resolver;
    const resposta = new Promise(resolve => { resolver = resolve; });
    const rotas = [];
    const pendente = navegarParaHistorico(cadastro, {
      dao: { buscarPorId: () => resposta }, signal: controller.signal, navigate: rota => rotas.push(rota),
    });
    // Simula o cleanup da tela; o transporte deliberadamente ignora o abort.
    controller.abort();
    resolver(cliente);
    await pendente;
    assert.deepEqual(rotas, []);
  });
}

test('Histórico já cancelado não inicia consulta', async () => {
  const controller = new AbortController();
  controller.abort();
  await navegarParaHistorico(cadastro, {
    signal: controller.signal,
    dao: { buscarPorId: () => assert.fail('consulta cancelada') },
    navigate: () => assert.fail('navegação cancelada'),
  });
});

test('Histórico preserva erros reais e rejeita vínculo de outra unidade', async () => {
  const signal = new AbortController().signal;
  const navigate = () => assert.fail('vínculo inválido');
  const erro = new Error('Falha de rede');
  await assert.rejects(navegarParaHistorico(cadastro, {
    signal, navigate, dao: { buscarPorId: async () => { throw erro; } },
  }), error => error === erro);
  for (const resultado of [null, { ...cliente, tenantId: 'outra-unidade' }]) {
    await assert.rejects(navegarParaHistorico(cadastro, {
      signal, navigate, dao: { buscarPorId: async () => resultado },
    }), /vínculo não está disponível/);
  }
});

test('Histórico normal usa ClienteDAO e preserva a identificação do dataset', async t => {
  const dataset = JSON.parse(await readFile(new URL('../../src/data/dataset_painel_multitenant.json', import.meta.url)));
  const original = dataset.clientes[0];
  const signal = new AbortController().signal;
  t.mock.method(globalThis, 'fetch', async (_url, options) => {
    assert.equal(options.signal, signal);
    return new Response(JSON.stringify(dataset.clientes), { status: 200 });
  });
  const dao = new ClienteDAO({ signal, baseUrl: 'https://localhost:7246' });
  const rotas = [];
  await navegarParaHistorico({ historico: { clienteId: original.id, tenantId: original.tenantId } }, {
    dao, signal, navigate: rota => rotas.push(rota),
  });
  assert.deepEqual(rotas, ['/historico-clientes?' + new URLSearchParams({ clienteId: original.id, tenantId: original.tenantId })]);
});
