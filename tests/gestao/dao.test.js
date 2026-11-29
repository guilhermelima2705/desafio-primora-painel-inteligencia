import test from 'node:test';
import assert from 'node:assert/strict';
import { GestaoClienteDAO } from '../../src/dao/GestaoClienteDAO.js';
import { gestaoDisponivel } from '../../src/api/gestaoConfig.js';

const opcoes = { desenvolvimento: true, origem: 'http://localhost:5173', baseUrl: 'https://localhost:7246', token: 'cabecalho.payload.assinatura' };
const cadastro = { id: 'id-demo', nome: 'Cliente', tenantId: 'vetor-sul', tenantNome: 'Vetor Sul', ativo: true, versaoEdicao: 'versao-demo' };
const pagina = { itens: [cadastro], total: 1, pagina: 1, tamanhoPagina: 10 };

test('gestão bloqueia produção, origem remota, API remota e HTTP', () => {
  assert.equal(gestaoDisponivel(opcoes), true);
  for (const alteracao of [
    { desenvolvimento: false }, { origem: 'https://painel-primora.vercel.app' },
    { baseUrl: 'https://api.example' }, { baseUrl: 'http://localhost:7246' },
    { baseUrl: 'https://user:senha@localhost:7246' }, { baseUrl: '' },
  ]) assert.equal(gestaoDisponivel({ ...opcoes, ...alteracao }), false);
});

test('listagem envia paginação e filtros combinados sem credenciais persistentes', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json(pagina));
  assert.deepEqual(await new GestaoClienteDAO(opcoes).listar({ nome: ' Cliente ', tenantId: 'vetor-sul', ativo: false, pagina: 2, tamanhoPagina: 10 }), pagina);
  const [url, init] = fetch.mock.calls[0].arguments;
  assert.equal(url.searchParams.get('nome'), 'Cliente');
  assert.equal(url.searchParams.get('ativo'), 'false');
  assert.equal(url.searchParams.get('tenantId'), 'vetor-sul');
  assert.equal(url.searchParams.get('pagina'), '2');
  assert.equal(init.headers.Authorization, 'Bearer cabecalho.payload.assinatura');
  assert.equal(init.credentials, 'omit');
  assert.equal(init.cache, 'no-store');
  assert.equal(init.redirect, 'error');
});

for (const [nome, executar, metodo, caminho, corpo] of [
  ['consulta', dao => dao.buscarPorId('id-demo'), 'GET', '/gestao/clientes/id-demo', undefined],
  ['cadastro', dao => dao.criar({ nome: 'Cliente', tenantId: 'vetor-sul' }), 'POST', '/gestao/clientes', { nome: 'Cliente', tenantId: 'vetor-sul' }],
  ['edição', dao => dao.editar('id-demo', { nome: 'Editado', versaoEdicao: 'original' }), 'PUT', '/gestao/clientes/id-demo', { nome: 'Editado', versaoEdicao: 'original' }],
  ['desativação', dao => dao.alterarStatus('id-demo', false, 'original'), 'PATCH', '/gestao/clientes/id-demo/status', { ativo: false, versaoEdicao: 'original' }],
  ['ativação', dao => dao.alterarStatus('id-demo', true, 'original'), 'PATCH', '/gestao/clientes/id-demo/status', { ativo: true, versaoEdicao: 'original' }],
]) {
  test(nome + ' preserva método, corpo e DTO', async t => {
    const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json(cadastro));
    assert.deepEqual(await executar(new GestaoClienteDAO(opcoes)), cadastro);
    const [url, init] = fetch.mock.calls[0].arguments;
    assert.equal(url.pathname, caminho);
    assert.equal(init.method, metodo);
    assert.deepEqual(init.body ? JSON.parse(init.body) : undefined, corpo);
  });
}

for (const status of [400, 401, 403, 404, 409, 500, 503]) {
  test('HTTP ' + status + ' produz erro tipado sem repetir a operação', async t => {
    const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ detail: 'detalhe interno que não deve ser exibido' }, { status }));
    await assert.rejects(new GestaoClienteDAO(opcoes).listar(), error => error.status === status && !error.message.includes('detalhe interno'));
    assert.equal(fetch.mock.callCount(), 1);
  });
}

test('sem token não executa requisição', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', () => { throw new Error('não chamar'); });
  await assert.rejects(new GestaoClienteDAO({ ...opcoes, token: '' }).listar(), error => error.status === 401);
  assert.equal(fetch.mock.callCount(), 0);
});

test('lista vazia preserva paginação', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ ...pagina, itens: [], total: 0 }));
  assert.deepEqual((await new GestaoClienteDAO(opcoes).listar()).itens, []);
});

for (const [nome, resposta] of [
  ['JSON inválido', () => new Response('{')],
  ['página inválida', () => Response.json([])],
  ['DTO inválido', () => Response.json({ ...pagina, itens: [{}] })],
  ['rede', () => { throw new TypeError('fetch failed'); }],
]) {
  test(nome + ' retorna mensagem compreensível', async t => {
    t.mock.method(globalThis, 'fetch', resposta);
    await assert.rejects(new GestaoClienteDAO(opcoes).listar(), error => error.status === 0);
  });
}

test('cancelamento preservado para descartar respostas antigas', async t => {
  const controller = new AbortController();
  controller.abort();
  t.mock.method(globalThis, 'fetch', async (_url, { signal }) => signal.throwIfAborted());
  await assert.rejects(new GestaoClienteDAO(opcoes).listar({}, controller.signal), { name: 'AbortError' });
});


test('texto copiado do terminal não é enviado como token', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', () => { throw new Error('não chamar'); });
  for (const token of ['Token de demonstração', 'PS C: exemplo', 'linha\nseguinte']) {
    await assert.rejects(new GestaoClienteDAO({ ...opcoes, token }).listar(), error => error.status === 401 && error.message.includes('somente o código'));
  }
  assert.equal(fetch.mock.callCount(), 0);
});