import { requisicaoGestao, ErroGestao } from '../api/gestaoHttp.js';

export function cadastroValido(item) {
  return item && typeof item.id === 'string' && typeof item.nome === 'string'
    && typeof item.tenantId === 'string' && typeof item.tenantNome === 'string'
    && typeof item.ativo === 'boolean' && typeof item.versaoEdicao === 'string';
}

export class GestaoClienteDAO {
  constructor(opcoes) { this.opcoes = opcoes; }
  async #enviar(caminho, opcoes = {}) {
    return requisicaoGestao(caminho, { ...this.opcoes, ...opcoes });
  }
  async listar({ nome = '', tenantId = '', ativo, pagina = 1, tamanhoPagina = 20 } = {}, signal) {
    const params = new URLSearchParams({ pagina, tamanhoPagina });
    if (nome.trim()) params.set('nome', nome.trim());
    if (tenantId) params.set('tenantId', tenantId);
    if (typeof ativo === 'boolean') params.set('ativo', ativo);
    const resposta = await this.#enviar('/gestao/clientes?' + params, { signal });
    if (!Array.isArray(resposta?.itens) || !resposta.itens.every(cadastroValido)
      || !Number.isInteger(resposta.total) || resposta.total < 0 || !Number.isInteger(resposta.pagina)
      || !Number.isInteger(resposta.tamanhoPagina)) throw new ErroGestao(0, 'A API retornou uma página inválida.');
    return resposta;
  }
  async #cadastro(caminho, opcoes) {
    const resposta = await this.#enviar(caminho, opcoes);
    if (!cadastroValido(resposta)) throw new ErroGestao(0, 'A API retornou um cadastro inválido.');
    return resposta;
  }
  buscarPorId(id, signal) { return this.#cadastro('/gestao/clientes/' + encodeURIComponent(id), { signal }); }
  criar(dados) { return this.#cadastro('/gestao/clientes', { method: 'POST', dados }); }
  editar(id, dados) { return this.#cadastro('/gestao/clientes/' + encodeURIComponent(id), { method: 'PUT', dados }); }
  alterarStatus(id, ativo, versaoEdicao) {
    return this.#cadastro('/gestao/clientes/' + encodeURIComponent(id) + '/status', { method: 'PATCH', dados: { ativo, versaoEdicao } });
  }
}

