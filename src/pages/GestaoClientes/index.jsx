import { useEffect, useRef, useState } from 'react';
import { Alert, Button, Card, Drawer, Dropdown, Empty, Form, Grid, Input, Popconfirm, Select, Space, Table, Tag, message } from 'antd';
import { MoreOutlined, PlusOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router';
import DashboardHeading from '../../components/DashboardHeading';
import { useGestaoSessao } from '../../api/gestaoSessao.js';
import { GestaoClienteDAO } from '../../dao/GestaoClienteDAO.js';
import { ClienteDAO } from '../../dao/ClienteDAO.js';
import { UnidadeDAO } from '../../dao/UnidadeDAO.js';
import { useListaDataset } from '../../hooks/useListaDataset.js';
import { navegarParaHistorico } from './historico.js';
import './gestao.css';

export default function GestaoClientes() {
  const { token, sessaoId, onNaoAutorizado } = useGestaoSessao();
  const navigate = useNavigate();
  const { md: desktop } = Grid.useBreakpoint();
  const unidades = useListaDataset(UnidadeDAO);
  const [form] = Form.useForm();
  const [mensagens, contextoMensagem] = message.useMessage();
  const [filtros, setFiltros] = useState({ pagina: 1, tamanhoPagina: 10 });
  const [tentativa, setTentativa] = useState(0);
  const [resultado, setResultado] = useState(null);
  const [editor, setEditor] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [acao, setAcao] = useState(null);
  const [erro, setErro] = useState(null);
  const [erroFormulario, setErroFormulario] = useState(null);
  const trava = useRef(false);
  const requisicao = useRef(null);
  const requisicaoHistorico = useRef(null);
  const chave = JSON.stringify([sessaoId, filtros, tentativa]);
  const lista = resultado?.chave === chave ? resultado : null;
  const carregando = Boolean(token) && !lista;
  

  useEffect(() => {
    const controller = new AbortController();
    if (token) {
      new GestaoClienteDAO({ token,onNaoAutorizado }).listar(filtros, controller.signal)
        .then(pagina => { if (!controller.signal.aborted) setResultado({ chave, pagina }); })
        .catch(error => {
          if (!controller.signal.aborted) {
            setResultado({ chave, erro: error });
            if (error.status === 401) { onNaoAutorizado(); setErro(error); }
          }
        });
    }
    return () => controller.abort();
  }, [token, filtros, tentativa, chave, onNaoAutorizado]);

  useEffect(() => () => { requisicao.current?.abort(); trava.current = false; }, [token]);

  useEffect(() => () => requisicaoHistorico.current?.abort(), [token, sessaoId]);

  const atualizar = () => { setTentativa(valor => valor + 1); };
  const tratarErro = (error, formulario = false) => {
    if (error.name === 'AbortError') return;
    if (error.status === 401) onNaoAutorizado();
    if (formulario) setErroFormulario(error);
    else setErro(error);
  };
  const abrir = (cadastro = null) => {
    setErroFormulario(null);
    form.resetFields();
    form.setFieldsValue(cadastro ?? { nome: '', tenantId: undefined, email: '', telefone: '' });
    setEditor({ cadastro });
  };
  const salvar = async (valores) => {
    if (trava.current) return;
    trava.current = true;
    setSalvando(true);
    setErroFormulario(null);
    const controller = new AbortController();
    requisicao.current = controller;
    const dados = { nome: valores.nome.trim(), tenantId: valores.tenantId,
      email: valores.email?.trim() || null, telefone: valores.telefone?.trim() || null };
    try {
      const administrativo = new GestaoClienteDAO({ token,onNaoAutorizado, signal: controller.signal });
      if (editor.cadastro) await administrativo.editar(editor.cadastro.id, { ...dados, versaoEdicao: editor.cadastro.versaoEdicao });
      else await administrativo.criar(dados);
      if (controller.signal.aborted) return;
      setEditor(null);
      atualizar();
      mensagens.success('Cliente salvo com sucesso.');
    } catch (error) { if (!controller.signal.aborted) tratarErro(error, true); }
    finally { if (requisicao.current === controller) { trava.current = false; setSalvando(false); } }
  };
  const alterarStatus = async (cadastro) => {
    if (trava.current) return;
    trava.current = true;
    setAcao(cadastro.id);
    setErro(null);
    const controller = new AbortController();
    requisicao.current = controller;
    try {
      await new GestaoClienteDAO({ token,onNaoAutorizado, signal: controller.signal }).alterarStatus(cadastro.id, !cadastro.ativo, cadastro.versaoEdicao);
      if (controller.signal.aborted) return;
      atualizar();
      mensagens.success(cadastro.ativo ? 'Cliente desativado.' : 'Cliente ativado.');
    } catch (error) { if (!controller.signal.aborted) tratarErro(error); }
    finally { if (requisicao.current === controller) { trava.current = false; setAcao(null); } }
  };
  const carregarAtual = async () => {
    if (trava.current) return;
    trava.current = true;
    setSalvando(true);
    const controller = new AbortController();
    requisicao.current = controller;
    try {
      const atual = await new GestaoClienteDAO({ token,onNaoAutorizado }).buscarPorId(editor.cadastro.id, controller.signal);
      if (controller.signal.aborted) return;
      form.setFieldsValue(atual);
      setEditor({ cadastro: atual });
      setErroFormulario(null);
      atualizar();
    } catch (error) { if (!controller.signal.aborted) tratarErro(error, true); }
    finally { if (requisicao.current === controller) { trava.current = false; setSalvando(false); } }
  };
  const verHistorico = async (cadastro) => {
    requisicaoHistorico.current?.abort();
    const controller = new AbortController();
    requisicaoHistorico.current = controller;
    setErro(null);
    try {
      await navegarParaHistorico(cadastro, {
        dao: new ClienteDAO({ token, onNaoAutorizado, signal: controller.signal }),
        signal: controller.signal,
        navigate,
      });
    } catch (error) { if (!controller.signal.aborted) setErro(error); }
  };
  const opcoesUnidades = unidades.itens.map(unidade => ({ value: unidade.id, label: unidade.nome }));
  const colunas = [
    { title: 'Cliente', dataIndex: 'nome', width: 220, render: (nome, cadastro) => <><strong>{nome}</strong><div>{cadastro.email || 'E-mail não informado'}</div></> },
    { title: 'Unidade', dataIndex: 'tenantNome', width: 190 },
    { title: 'Telefone', dataIndex: 'telefone', width: 150, render: valor => valor || 'Não informado' },
    { title: 'Status', dataIndex: 'ativo', width: 100, render: ativo => <Tag color={ativo ? 'green' : 'default'}>{ativo ? 'Ativo' : 'Inativo'}</Tag> },
    { title: 'Histórico', width: 170, render: (_, cadastro) => cadastro.historico?.clienteId && cadastro.historico?.tenantId
      ? <Button type="link" onClick={() => verHistorico(cadastro)}>Ver histórico</Button> : <span>Sem histórico disponível</span> },
    { title: 'Ações', width: 110, fixed: 'right', render: (_, cadastro) => <Dropdown trigger={['click']} menu={{
      items: [
        { key: 'editar', label: 'Editar', disabled: Boolean(acao) || salvando },
        { key: 'status', label: cadastro.ativo ? 'Desativar cliente' : 'Ativar cliente', disabled: Boolean(acao) || salvando },
      ],
      onClick: ({ key }) => key === 'editar' ? abrir(cadastro) : alterarStatus(cadastro),
    }}><Button aria-label={'Ações de ' + cadastro.nome} loading={acao === cadastro.id} icon={<MoreOutlined />}>Ações</Button></Dropdown> },
  ];
  return <div className="gestao-page">
    {contextoMensagem}
    <DashboardHeading eyebrow="Relacionamento e operação" title="Gestão de Clientes">Cadastre e organize clientes na demonstração local, preservando os indicadores acadêmicos.</DashboardHeading>
    <>
      <Card>
        <div className="gestao-toolbar"><div><h3>Clientes cadastrados</h3><span>Pesquisa, cadastro e desativação sem exclusão de dados.</span></div><Button type="primary" icon={<PlusOutlined />} onClick={() => abrir()} disabled={salvando || Boolean(acao)}>Novo cliente</Button></div>
        {unidades.status === 'erro' && <Alert type="error" title="Não foi possível carregar as unidades." action={<Button onClick={unidades.tentarNovamente}>Tentar novamente</Button>} />}
        <Form name="gestao-filtros" className="gestao-filtros" onFinish={valores => setFiltros({ ...valores, ativo: valores.status === undefined ? undefined : valores.status === 'ativo', pagina: 1, tamanhoPagina: filtros.tamanhoPagina })}>
          <label>Pesquisar por nome<Form.Item name="nome" noStyle><Input placeholder="Nome do cliente" allowClear /></Form.Item></label>
          <label>Unidade<Form.Item name="tenantId" noStyle><Select aria-label="Filtrar por unidade" placeholder="Todas as unidades" allowClear options={opcoesUnidades} loading={unidades.status === 'carregando'} /></Form.Item></label>
          <label>Status<Form.Item name="status" noStyle><Select aria-label="Filtrar por status" placeholder="Todos" allowClear options={[{ value: 'ativo', label: 'Ativos' }, { value: 'inativo', label: 'Inativos' }]} /></Form.Item></label>
          <Button htmlType="submit" type="primary">Pesquisar</Button>
        </Form>
        {(erro || lista?.erro) && <Alert type="error" showIcon title={(erro || lista.erro).message} action={<Button onClick={() => { setErro(null); atualizar(); }}>Tentar novamente</Button>} />}
        <div className="gestao-table"><Table rowKey="id" columns={colunas} dataSource={lista?.pagina?.itens ?? []} loading={carregando}
          scroll={{ x: 1040 }} locale={{ emptyText: <Empty description={lista?.erro ? 'Não foi possível carregar os clientes.' : 'Nenhum cliente encontrado.'} /> }}
          pagination={{ current: filtros.pagina, pageSize: filtros.tamanhoPagina, total: lista?.pagina?.total ?? 0, showSizeChanger: true, pageSizeOptions: [5, 10, 20, 50], simple: !desktop,
            onChange: (pagina, tamanhoPagina) => setFiltros(atual => ({ ...atual, pagina, tamanhoPagina })) }} /></div>
      </Card>
    </>
    <Drawer title={editor?.cadastro ? 'Editar cliente' : 'Novo cliente'} open={Boolean(editor) && Boolean(token)}
      onClose={() => { if (!salvando) setEditor(null); }} size={desktop ? 480 : '100%'} className="gestao-drawer"
      closable={!salvando} mask={{ closable: !salvando }} keyboard={!salvando}>
      {erroFormulario && <Alert type="error" showIcon title={erroFormulario.message}
        action={erroFormulario.status === 409 && <Popconfirm title="Substituir o formulário pela versão atual?" description="Os dados preenchidos serão descartados." onConfirm={carregarAtual}><Button disabled={salvando}>Carregar versão atual</Button></Popconfirm>} />}
      <Form name="gestao-cadastro" form={form} layout="vertical" onFinish={salvar} disabled={salvando}>
        <Form.Item name="nome" label="Nome" rules={[{ required: true, whitespace: true, message: 'Informe o nome.' }, { max: 200, message: 'Use até 200 caracteres.' }]}><Input maxLength={200} /></Form.Item>
        <Form.Item name="tenantId" label="Unidade" rules={[{ required: true, message: 'Selecione a unidade.' }]}><Select options={opcoesUnidades} loading={unidades.status === 'carregando'} placeholder="Selecione a unidade" /></Form.Item>
        <Form.Item name="email" label="E-mail (opcional)" rules={[{ type: 'email', message: 'Informe um e-mail válido.' }, { max: 254 }]}><Input maxLength={254} autoComplete="email" /></Form.Item>
        <Form.Item name="telefone" label="Telefone (opcional)" rules={[{ max: 30 }]}><Input maxLength={30} autoComplete="tel" /></Form.Item>
        <Space wrap><Button type="primary" htmlType="submit" loading={salvando} disabled={erroFormulario?.status === 409 || unidades.status !== 'pronto'}>Salvar cliente</Button><Button onClick={() => setEditor(null)} disabled={salvando}>Cancelar</Button></Space>
      </Form>
    </Drawer>
  </div>;
}

