# Primora: Painel de Inteligência Multi-tenant

Projeto Integrador do programa **Bolsa Futuro Digital (BFD)**, desenvolvido para a empresa parceira **Primora**.

A Primora atende várias unidades (tenants) e precisa acompanhar, em um só lugar, a situação de cada uma e o histórico de seus clientes. Este projeto é um **protótipo acadêmico** de painel web que resolve isso: mostra os indicadores de cada unidade, compara as unidades de forma proporcional ao porte e exibe a linha do tempo de eventos de cada cliente. Todos os dados usados são **simulados**.

---

## Deploy da aplicação

- **Front-end (publicado no Vercel):** https://painel-primora.vercel.app
- **API usada pela versão publicada:** back-end próprio do grupo, hospedado no Render: https://primora-backend-wihg.onrender.com (endpoints `/unidades` e `/clientes`).
- **API do professor (n8n):** endpoints GET para desenvolvimento e testes, descritos em [Integração com API REST](#integração-com-api-rest).

## Repositórios do projeto

- **Front-end (este repositório):** https://github.com/guilhermelima2705/desafio-primora-painel-inteligencia
- **Back-end próprio do grupo (ASP.NET Core e PostgreSQL):** https://github.com/guilhermelima2705/primora-backend.

## Visão geral

- **Domínio:** gestão e acompanhamento de unidades (tenants) e clientes.
- **Entidades principais:** Unidade e Cliente. Cada cliente tem Eventos e Registros de Saúde.
- **Objetivo:** apresentar indicadores por unidade, comparar unidades considerando o porte e mostrar o histórico de cada cliente.
- **Origem dos dados:** a aplicação consulta dois endpoints GET. Os dados são simulados, e a base de referência é o arquivo `src/data/dataset_painel_multitenant.json`, fornecido pela empresa (4 unidades e 3 clientes).
- **Persistência:** não há. O front-end apenas lê os dados.
- **Multi-tenant:** o termo se refere à visualização de unidades fictícias. Não há autenticação nem isolamento real de dados.

## Tecnologias utilizadas

- React 19 e React DOM
- JavaScript (ES6+) e JSX
- Vite 8
- Ant Design 6 e Ant Design Icons 6
- React Router 8
- Recharts 3 (gráficos)
- CSS próprio (layout responsivo)
- ESLint 10
- Testes com `node --test`

As versões exatas estão no `package-lock.json`.

## Desafio atendido

Funcionalidades implementadas:

- Navegação entre três telas, com menu lateral que vira menu em gaveta (Drawer) no celular.
- **Visão Geral:** seleção de uma entre as quatro unidades, com cartão da carteira, eventos de engajamento de 7 dias, funil de 90 dias e gráficos de engajamento e saúde da carteira.
- **Comparativo entre Unidades:** tabela, ranking e gráfico de risco proporcional das quatro unidades.
- **Histórico de Clientes:** seleção de um entre os três clientes, com identificação, unidade, série de score de saúde e timeline de eventos.
- Consumo dos dados por API REST (`fetch`), com estados de carregando, erro (com botão "Tentar novamente") e lista vazia.
- Camada de modelos e DAOs.

Limitações conhecidas:

- Os dados são simulados e a API disponível só aceita GET. Não há cadastro, edição nem exclusão.
- Não há autenticação nem isolamento real entre tenants.
- Alguns campos do JSON são carregados nos modelos, mas não são exibidos nas telas: `receitaCarteira90d`, `activeUsers7d`, `funnelTrend30d` e `riscoDrivers`.
- Os valores do Comparativo são indicadores descritivos, não previsões.
- A seleção de unidade e de cliente volta ao valor inicial ao sair e voltar para a tela, pois não há persistência.

## Requisitos funcionais (RF)

| Código | Requisito | Situação |
| --- | --- | --- |
| RF01 | Navegar entre as três telas pelo menu, com a tela ativa destacada | Atendido |
| RF02 | Selecionar uma unidade e ver seus indicadores (carteira, engajamento, funil) | Atendido |
| RF03 | Ver gráficos de engajamento e de saúde da carteira da unidade selecionada | Atendido |
| RF04 | Comparar as quatro unidades por risco proporcional ao porte, em tabela, ranking e gráfico | Atendido |
| RF05 | Selecionar um cliente e ver sua identificação e a unidade a que pertence | Atendido |
| RF06 | Ver a série de score de saúde do cliente | Atendido |
| RF07 | Ver a timeline de eventos do cliente, do mais recente ao mais antigo | Atendido |
| RF08 | Carregar os dados por API REST, com tratamento de carregando, erro e lista vazia | Atendido |

## Requisitos não funcionais (RNF)

| Código | Requisito | Situação |
| --- | --- | --- |
| RNF01 | Aplicação em ReactJS com Vite | Atendido |
| RNF02 | Interface com Ant Design | Atendido |
| RNF03 | Comunicação com a API REST via `fetch` | Atendido |
| RNF04 | Padrão DAO para acesso aos dados | Atendido |
| RNF05 | Modelos com atributos privados, getters e validação | Atendido |
| RNF06 | Responsividade (testada em 320, 390, 768 e 1440 pixels) | Atendido |
| RNF07 | Código organizado por pastas e responsabilidades | Atendido |
| RNF08 | Testes automatizados dos modelos, DAOs, API e indicadores | Atendido |
| RNF09 | Dados identificados como simulados na interface | Atendido |

## Telas da aplicação

**Visão Geral (computador)**

![Visão Geral no computador](docs/imagens/visao-geral-desktop.png)

**Comparativo entre Unidades**

![Comparativo entre Unidades](docs/imagens/comparativo.png)

**Histórico de Clientes (computador)**

![Histórico de Clientes no computador](docs/imagens/historico-desktop.png)

**Comparativo entre Unidades (celular)**

<img src="docs/imagens/comparativo-celular.png" alt="Comparativo entre Unidades no celular" width="500">

**Menu em gaveta no celular**

<img src="docs/imagens/menu-celular.png" alt="Menu em gaveta no celular" width="500">

## Modelagem dos dados

Diagrama de classes (arquivo-fonte em PlantUML: [`docs/diagrama-classes.puml`](docs/diagrama-classes.puml)):

![Diagrama de classes](docs/imagens/diagrama-classes.png)

| Classe | Descrição | Principais atributos |
| --- | --- | --- |
| `Unidade` | Unidade (tenant) da Primora | `id`, `nome`, `porte`, `carteiraTotalClientes`, `engagementEvents7d`, `funnel90d`, `healthDistribution`, `riscoAbsoluto` e outros |
| `Cliente` | Cliente ligado a uma unidade pelo `tenantId` | `id`, `nome`, `tenantId`, `tenantNome`, eventos e série de saúde |
| `Evento` | Evento da timeline do cliente | `data`, `tipo`, `titulo`, `valor` (opcional) |
| `RegistroSaude` | Ponto da série de saúde do cliente | `data`, `score` (de 0 a 100) |

Relacionamentos: um `Cliente` pertence a uma `Unidade` (vínculo por `tenantId`) e possui vários `Evento` e vários `RegistroSaude`. Eventos e registros de saúde são coleções internas do cliente e não têm DAO próprio.

Os modelos usam atributos privados (`#`), getters que devolvem cópias dos dados e validação que lança `TypeError` para dados inválidos. Os objetos são congelados com `Object.freeze`.

## Integração com API REST

O front-end consome a API apenas com requisições **GET**. Os dados são do dataset **fictício** da Primora (4 unidades e 3 clientes). A URL base fica na variável `VITE_API_BASE_URL`, e o front-end acrescenta `/unidades` ou `/clientes`. Nenhuma credencial é necessária.

**Versão publicada (back-end próprio do grupo, no Render):**

| Método | Endpoint | Uso |
| --- | --- | --- |
| GET | `https://primora-backend-wihg.onrender.com/unidades` | Lista das 4 unidades. Alimenta a Visão Geral e o Comparativo |
| GET | `https://primora-backend-wihg.onrender.com/clientes` | Lista dos 3 clientes. Alimenta o Histórico de Clientes |

**API do professor (n8n), usada em desenvolvimento e testes:**

| Método | Endpoint | Uso |
| --- | --- | --- |
| GET | `https://n8n.incluc0de.com.br/webhook/primora/v1/unidades` | Lista das 4 unidades |
| GET | `https://n8n.incluc0de.com.br/webhook/primora/v1/clientes` | Lista dos 3 clientes |

As duas APIs entregam o mesmo formato de dados (uma lista em JSON), então o front-end funciona com qualquer uma delas, bastando trocar a `VITE_API_BASE_URL`.

**Fluxo dos dados:** tela, hook `useListaDataset`, DAO (`UnidadeDAO` ou `ClienteDAO`), função `buscarLista` (`src/api/http.js`) e, por fim, o modelo (`Unidade` ou `Cliente`).

| Classe DAO | Métodos assíncronos |
| --- | --- |
| `UnidadeDAO` | `carregar()`, `listar()`, `buscarPorId(id)` |
| `ClienteDAO` | `carregar()`, `listar()`, `buscarPorId(id)`, `listarPorUnidade(tenantId)` |

Buscas sem resultado retornam `null` e listagens vazias retornam `[]`. O contrato dos DAOs foi definido para a atividade acadêmica e não é uma API oficial da Primora.

**Tratamento de erros** (`buscarLista`): falta da variável de ambiente, falha de conexão, resposta HTTP diferente de sucesso, JSON inválido e formato inesperado (que não seja uma lista). Nessas situações a tela mostra um aviso de erro e o botão "Tentar novamente". O carregamento usa `AbortController` para cancelar a consulta ao sair da tela.

**Filtros e apresentação:** o front-end filtra os dados no navegador. A unidade e o cliente selecionados são localizados por `id`. O Comparativo calcula o risco proporcional como (risco + crítico) dividido pela carteira total, e a taxa de sucesso do funil como sucesso dividido por tarefas geradas. As fórmulas estão em `src/pages/Comparativo/README.md`.

## Estrutura do projeto front-end

```text
.
├── docs/                    (diagrama UML e imagens do README)
├── public/
├── scripts/                 (testes de navegador das Sprints 4 e 6)
├── src/
│   ├── api/                 (http.js: fetch e tratamento de erros)
│   ├── assets/              (logo e imagens)
│   ├── components/          (componentes reutilizáveis)
│   │   └── layout/          (layout, menu lateral e Drawer)
│   ├── dao/                 (UnidadeDAO e ClienteDAO)
│   ├── data/                (dataset JSON de referência)
│   ├── hooks/               (useListaDataset)
│   ├── models/              (Unidade, Cliente, Evento, RegistroSaude, validacao)
│   ├── pages/
│   │   ├── VisaoGeral/
│   │   ├── Comparativo/
│   │   └── HistoricoClientes/
│   ├── routes/              (AppRoutes.jsx)
│   ├── styles/              (CSS global)
│   ├── App.jsx
│   └── main.jsx
├── tests/
│   ├── sprint5/             (modelos e DAOs)
│   └── sprint6/             (camada HTTP)
├── .env.example
├── package.json
└── vite.config.js
```

Rotas: `/` (Visão Geral), `/comparativo` e `/historico-clientes`. Qualquer outro endereço redireciona para `/`.

## Execução local

**Pré-requisitos:** Git, Node.js `^20.19.0` ou `>=22.12.0` e npm.

```bash
git clone https://github.com/guilhermelima2705/desafio-primora-painel-inteligencia.git
cd desafio-primora-painel-inteligencia
cp .env.example .env.local
npm ci
npm run dev
```

No Windows (PowerShell), use `Copy-Item .env.example .env.local` e `npm.cmd` no lugar de `npm`.

**Configuração da API:** abra o `.env.local` e defina a URL base da API. Para rodar com a API do professor:

```text
VITE_API_BASE_URL=https://n8n.incluc0de.com.br/webhook/primora/v1
```

Para usar o back-end do grupo publicado no Render:

```text
VITE_API_BASE_URL=https://primora-backend-wihg.onrender.com
```

Reinicie o `npm run dev` depois de alterar o arquivo. Acesse `http://localhost:5173`. O `.env.local` não vai para o GitHub. O `.env.example` do repositório aponta para `https://localhost:7246` (o back-end rodando na máquina do desenvolvedor), por isso quem clonar deve usar uma das duas URLs acima.

**Validação:**

```bash
npm run lint
npm run build
node --test tests src/pages/Comparativo/indicadores.test.js
```

## Autoria

- Guilherme de Souza Lima
- Erika Priscilla Ferreira Rocha da Silva
- Tamires dos Santos Ramos

Curso: Desenvolvimento de Software com Formação Front-End React.
Instituição: Instituto Federal de Brasília (IFB), Campus Taguatinga.
Projeto: Projeto Integrador, Bolsa Futuro Digital (BFD). Empresa parceira: Primora.

## Considerações finais

Resultados: o painel entrega as três telas pedidas pela Primora, com dados vindos de API REST, camada de modelos e DAOs, interface responsiva e testes automatizados.

Dificuldades:

- Deixar as telas responsivas, principalmente os gráficos, a tabela do Comparativo e a linha do tempo do Histórico em telas pequenas.
- Integrar os dados por API REST e tratar os casos de carregamento, erro e nova tentativa.
- Organizar o trabalho em equipe com branches e Pull Requests.
- Entender e manter a separação em camadas (tela, hook, DAO e modelo).

Possíveis melhorias:

- Exibir os campos que hoje não aparecem nas telas (`receitaCarteira90d`, `activeUsers7d`, `funnelTrend30d` e `riscoDrivers`).
- Persistir a seleção de unidade e de cliente.
- Adicionar autenticação e isolamento real entre tenants, caso o projeto evolua além do protótipo.
- Evoluir a API para aceitar cadastro e edição, hoje apenas leitura.

## Gestão de Clientes — demonstração local (Etapa 3)

> Atualização: o fluxo manual de token desta etapa foi substituído pelo login com usuário e senha da Etapa 4, descrito ao final deste README.

Funcionalidade extra, independente da Sprint 7. A nova opção é a primeira do menu; a Visão Geral permanece em `/`. A rota administrativa é `/gestao-clientes`, disponível exclusivamente no Vite em desenvolvimento, acessado por loopback e com `VITE_API_BASE_URL` apontando para uma API HTTPS de loopback. Builds de produção não habilitam essa rota nem a opção de menu.

### Iniciar

1. Inicie o Docker Desktop já instalado e o contêiner PostgreSQL existente.
2. Na raiz do backend, selecione explicitamente a demonstração local e prepare o acesso:

```powershell
. .\scripts\Set-PrimoraGestaoDemoEnvironment.ps1
. .\scripts\Set-PrimoraGestaoAccess.ps1 -CopiarToken
dotnet run --project src/Primora.Api -c Release --launch-profile https
```

Esses scripts pertencem ao backend e usam somente `127.0.0.1:5433/primora_gestao_demo`. Não utilize os scripts de conexão do Neon. O script de acesso já existente guarda a chave com DPAPI e copia o token de uma hora quando solicitado; nenhuma chave JWT deve ser fornecida ao frontend.

3. No frontend, mantenha a configuração local ignorada pelo Git:

```dotenv
VITE_API_BASE_URL=https://localhost:7246
```

4. Execute `npm.cmd run dev -- --host 127.0.0.1` e acesse `http://127.0.0.1:5173/gestao-clientes`.
5. Cole o token no campo de acesso e clique em **Acessar gestão**. Não envie tokens pelo chat. Limpe a área de transferência depois de colar.

O token permanece exclusivamente no estado React durante a navegação. Recarregar a página ou encerrar o acesso exige informar outro token. Não há localStorage, sessionStorage, arquivo de token ou variável VITE de credenciais. O navegador envia Bearer somente à API HTTPS local, sem cookies, sem cache e sem seguir redirecionamentos. A autorização de perfil e unidade continua sendo feita pelo backend.

### Tela e comportamento

- Pesquisa por nome e filtros combinados por unidade e status são aplicados pelo botão Pesquisar.
- Paginação é feita pelo servidor. Seleções de filtros reiniciam a primeira página.
- Ações Editar e Ativar/Desativar ficam no menu Ações de cada linha.
- Cadastro e edição usam Drawer responsivo com nome obrigatório (200 caracteres), unidade válida, e-mail opcional validado (254) e telefone opcional (30).
- O envio é bloqueado enquanto há uma mutação em andamento; falhas preservam o formulário.
- Edições e mudanças de status enviam `versaoEdicao`. Um 409 impede repetir o salvamento com a versão antiga. **Carregar versão atual** solicita confirmação antes de substituir os campos preenchidos; não há sobrescrita automática.
- Falhas 400/401/403/404/409 e de conexão/servidor têm mensagens específicas. Um 401 encerra o acesso em memória e solicita novo token.
- Listagens anteriores são canceladas ao trocar filtros, página, sessão ou sair da tela.
- **Ver histórico** só aparece com vínculo histórico. Antes de navegar, o cliente acadêmico e sua unidade são conferidos. O Histórico aceita `?clienteId=...&tenantId=...`; um vínculo ausente mostra aviso, sem selecionar silenciosamente outro cliente.
- Clientes administrativos novos não recebem eventos ou scores fictícios.
- Em telas pequenas, filtros ficam empilhados, o Drawer ocupa a largura disponível e a rolagem horizontal da tabela fica dentro dela.

### Organização

- `src/api/gestaoConfig.js`: habilitação estritamente local.
- `src/api/gestaoHttp.js`: Bearer, transporte, cancelamento e erros.
- `src/api/gestaoSessao.js` e `src/components/GestaoSessaoProvider.jsx`: sessão em memória.
- `src/dao/GestaoClienteDAO.js`: listar, buscarPorId, criar, editar e alterarStatus.
- `src/pages/GestaoClientes/`: página, Drawer, filtros, tabela e estilos.
- `tests/gestao/`: contratos HTTP e integração local opcional.

O ClienteDAO acadêmico e os cálculos do Comparativo permanecem preservados. Nenhuma dependência adicional foi instalada.

### Testes

```powershell
node --test tests/gestao/dao.test.js tests/sprint5/*.test.js tests/sprint6/*.test.js src/pages/Comparativo/indicadores.test.js
npm.cmd run lint
npm.cmd run build
```

Para o teste opcional dos DAOs contra a API real, com a API local iniciada, execute na raiz do backend:

```powershell
. .\scripts\Set-PrimoraGestaoDemoEnvironment.ps1
. .\scripts\Set-PrimoraGestaoAccess.ps1
$env:PRIMORA_GESTAO_TEST_TOKEN = $PrimoraGestaoToken
. .\scripts\Set-PrimoraGestaoAccess.ps1 -Perfil Consulta
$env:PRIMORA_GESTAO_NEGADO_TOKEN = $PrimoraGestaoToken
node --use-system-ca --test '..\desafio-primora-painel-inteligencia\tests\gestao\integracao-local.test.js'
Remove-Item Env:PRIMORA_GESTAO_TEST_TOKEN, Env:PRIMORA_GESTAO_NEGADO_TOKEN
```

O teste valida operações reais, filtros, concorrência e erros; compara os arrays acadêmicos antes e depois. Cria um cadastro com prefixo **[Teste Etapa 3]** e o deixa desativado ao final, sem exclusão física. Cada execução gera um cadastro identificado. Sem a variável de token, esse teste é ignorado. A conexão usa a confiança do certificado local do Windows, sem desativar a validação TLS.

Para a revisão visual, conferir acesso, filtros, tabela, ações e Drawer em 320, 390, 768 e 1440 px; testar também token expirado, perfil Consulta, falha de conexão, formulário inválido, conflito entre duas abas e navegação de ida/volta do Histórico. Não publicar a gestão local no Vercel/Render.

Validação visual concluída em 26/11/2026 no banco local: cadastro, edição, desativação/reativação, pesquisa, filtros combinados, lista vazia, troca de páginas e vínculo real com o Histórico. O teste de edição concorrente confirmou HTTP 409, preservação do formulário, bloqueio do salvamento antigo e recarga somente após confirmação. O seletor de paginação oferece 5, 10, 20 e 50 registros. Os formulários usam identificadores distintos para preservar a associação dos rótulos.

As larguras 320, 390, 768 e 1440 px foram verificadas com sessão autenticada: sem rolagem horizontal da página, tabela com rolagem interna e Drawer dentro da largura disponível. Visão Geral, Comparativo e Histórico foram conferidos pela navegação. O console não apresentou erros ou avisos na conferência final. Permanecem os três cadastros iniciais ativos e três cadastros identificados de teste inativos (um automatizado e dois visuais), sem exclusão física. Nenhum dado acadêmico foi alterado.
## Etapa 4 — Login local de demonstração

Este fluxo substitui o acesso por colagem de JWT da Etapa 3. A rota inicial da demonstração local é `/login`; o usuário informa usuário e senha, e a API emite o token automaticamente. A interface usa o logo oficial, Ant Design e a identidade visual Primora, sem instruções de scripts na tela.

Mantenha a configuração local:
```dotenv
VITE_API_BASE_URL=https://localhost:7246
```

Inicie o backend com os scripts `Set-PrimoraGestaoDemoEnvironment.ps1` e `Set-PrimoraGestaoLogin.ps1`, conforme o README do backend. Depois execute `npm.cmd run dev -- --host 127.0.0.1` neste frontend e acesse `http://127.0.0.1:5173/login`. A configuração e redefinição segura da senha são feitas apenas no backend, com Read-Host -AsSecureString; não coloque credenciais em arquivos do frontend.

Após entrar, o usuário é encaminhado à Gestão de Clientes. As quatro páginas exigem sessão na demonstração; a navegação mantém a Gestão em primeiro lugar e a Visão Geral em `/`. O cabeçalho mostra a identificação e Sair. O JWT e a identificação permanecem exclusivamente em memória. Não há localStorage/sessionStorage nem VITE com senha/token. Recarregar a página exige novo login. Expiração de uma hora e HTTP 401 encerram a sessão com mensagem apropriada. Respostas atrasadas de uma sessão anterior não encerram um novo login.

O carregamento acadêmico passa o Bearer somente quando a aplicação está na demonstração HTTPS local; produção continua sem login obrigatório. O ClienteDAO e UnidadeDAO preservam seus métodos; as fórmulas, dados acadêmicos e modelos permanecem os mesmos. O link do cadastro administrativo para o Histórico também usa a sessão.

Arquivos principais adicionados: `src/pages/Login/`, `src/api/login.js`, `src/api/sessao.js`, `src/components/RotaProtegida.jsx` e `tests/login/`. A sessão existente foi reutilizada, assim como o DAO administrativo.

```powershell
npm.cmd run lint
npm.cmd run build
node --test tests/login/*.test.js tests/gestao/*.test.js tests/sprint5/*.test.js tests/sprint6/*.test.js src/pages/Comparativo/indicadores.test.js
```

Os dois testes de integração real são opcionais e ficam ignorados sem credenciais de teste no ambiente do processo. Foram executados separadamente contra a API HTTPS local, incluindo autenticação, consultas dos DAOs acadêmicos e CRUD com token emitido pelo login. Nunca grave essas variáveis em .env ou VITE. O teste de CRUD deixa um cadastro identificado desativado, sem exclusão física.

A validação de navegador cobriu campos obrigatórios, mensagem genérica para credenciais incorretas, visualizar/ocultar senha, bloqueio das quatro rotas sem sessão e larguras 320, 390, 768 e 1440 px, sem rolagem horizontal. Logout, expiração e proteção contra respostas antigas também têm testes automatizados. A tela de login fica aberta para a validação manual final do usuário. Permanece o aviso não bloqueante de bundle acima de 500 kB.

Esta autenticação é exclusivamente local. Nenhuma configuração do Vercel, Render ou Neon foi alterada. Um futuro acesso administrativo público exigirá planejamento próprio de identidade e autorização.

Arquivos criados na Etapa 4: src/api/login.js, src/api/sessao.js, src/components/RotaProtegida.jsx, src/pages/Login/index.jsx, src/pages/Login/login.css, tests/login/login.test.js, tests/login/sessao.test.js e tests/login/integracao-local.test.js.

Arquivos anteriores ajustados nesta etapa: src/components/GestaoSessaoProvider.jsx, src/api/http.js, src/api/gestaoHttp.js, src/hooks/useListaDataset.js, src/pages/GestaoClientes/index.jsx, src/routes/AppRoutes.jsx, src/components/layout/AppLayout.jsx, src/styles/global.css, tests/gestao/integracao-local.test.js e README.md. As alterações anteriores do menu, Histórico, modelos e DAOs foram preservadas.
## Demonstração publicada isolada

No novo projeto Vercel, configure VITE_APP_MODE=demonstracao, VITE_DEMO_ORIGIN com a origem HTTPS exata desse frontend e VITE_API_BASE_URL com a API exclusiva de demonstração. São configurações públicas; nenhuma delas deve conter senha, token ou chave JWT. O projeto acadêmico existente mantém sua configuração, sem habilitar esse modo.

A demonstração publicada exige login em todas as quatro páginas, começa em /login e encaminha para /gestao-clientes após autenticação. JWT permanece somente em memória; atualizar a página exige novo login. A demonstração local continua funcionando com Vite em loopback e API HTTPS local. Mudanças de variáveis VITE exigem novo build.

A origem definida em VITE_DEMO_ORIGIN também precisa estar na lista CORS exata da API. Nunca use origem curinga para autorizar escrita. Verifique acesso direto e atualização das rotas na hospedagem; a aplicação utiliza BrowserRouter.

Validação: npm.cmd run lint; npm.cmd run build; node --test tests/login/*.test.js tests/gestao/*.test.js tests/sprint5/*.test.js tests/sprint6/*.test.js src/pages/Comparativo/indicadores.test.js. Os testes reais opcionais criam cadastro identificado e o deixam inativo. Execute-os apenas no ambiente de demonstração.
Endereço da demonstração isolada: https://primora-demonstracao.vercel.app. API exclusiva: https://primora-demo-api.onrender.com. A regra em vercel.json permite abrir e atualizar diretamente as rotas React.
