export async function navegarParaHistorico(cadastro, { dao, signal, navigate }) {
  if (signal.aborted) return;
  const cliente = await dao.buscarPorId(cadastro.historico.clienteId);
  if (signal.aborted) return;
  if (!cliente || cliente.tenantId !== cadastro.historico.tenantId) {
    throw new Error('O vínculo não está disponível no histórico publicado.');
  }
  navigate('/historico-clientes?' + new URLSearchParams({ clienteId: cliente.id, tenantId: cliente.tenantId }));
}
