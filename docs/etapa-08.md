# Etapa 08 — Aplicação com Framework Front-end (React)

Interface final do Sistema de Fila feita em **React + TypeScript** (com Vite), consumindo a API
Django/PostgreSQL das etapas 6 e 7. O código fica em `web/`.

**Jornada completa implementada:** consultar → visualizar → criar → editar → excluir (recurso `senhas`).
Também há o botão "Chamar próxima senha", que usa `POST /api/atendimentos/`.

---

## 1. Escolha: React

| Escolha | Motivo |
|---------|--------|
| **React** | Modelo declarativo: a tela é descrita a partir do estado, e o React atualiza o DOM sozinho. Elimina a manipulação manual de elementos das etapas 3 a 5. |
| **TypeScript** | Props e respostas da API ficam tipadas (`types.ts`); erros como campo inexistente aparecem na hora da escrita. |
| **Vite** | Servidor de desenvolvimento e build rápidos, com configuração mínima. |
| **React Router** | Cada tela da jornada tem URL própria (`/senhas/3/editar`), que pode ser aberta, recarregada e compartilhada. |

Só o que é necessário foi instalado: `react`, `react-dom` e `react-router-dom`. Nenhuma biblioteca de estado
ou de requisições, porque os recursos nativos (hooks, Context e Fetch API) bastam para este escopo.

---

## 2. Como o React organiza componentes

**Componente** é uma função que recebe dados (*props*) e devolve a interface (JSX). Cada pedaço da tela
é um componente, e componentes se **compõem** como blocos:

```
App
└─ ToastProvider                  estado global: avisos
   └─ BrowserRouter / Routes      uma página por rota
      ├─ LayoutPublico              sem menu, tema público (/quiosque e /tv)
      │  ├─ QuiosquePage            emitir senha → Cartao, Campo, Botao, Feedback
      │  └─ TvPage                  relógio, "chamando agora", fila, avisos (polling 3 s)
      └─ Layout                   topo + menu + <Outlet/> (aqui entra a página da rota)
         ├─ PainelAtendentePage     fila 2:1, Chamar Próximo, resumo (polling 5 s)
         ├─ RelatoriosPage          filtros, resumo, gráfico, tabelas, exemplo, falha simulada
         │   └─ ResumoRelatorio, DistribuicaoRelatorio, GraficoLinhas + LegendaGrafico,
         │      TabelaDias, ListaHoras
         ├─ ListaSenhasPage       CONSULTAR / EXCLUIR / CHAMAR PRÓXIMA
         │   ├─ Cartao
         │   │   ├─ FiltrosSenhas
         │   │   ├─ Carregando | MensagemErro | EstadoVazio
         │   │   └─ TabelaSenhas → TipoBadge, SituacaoBadge, Botao
         │   └─ ConfirmDialog
         ├─ DetalheSenhaPage      VISUALIZAR
         │   └─ Cartao → DetalhesSenha → TipoBadge, SituacaoBadge
         ├─ NovaSenhaPage         CRIAR
         │   └─ Cartao → SenhaForm → Campo, Botao
         └─ EditarSenhaPage       EDITAR
             └─ Cartao → SenhaForm → Campo, Botao   (o MESMO formulário da criação)
```

**Reutilização.** `Botao`, `Cartao`, `Campo`, `TipoBadge`, `SituacaoBadge`, `Carregando`, `MensagemErro`,
`EstadoVazio` e `ConfirmDialog` são usados em várias páginas. `SenhaForm` serve para criar e editar:
só mudam as props `modo` e `valoresIniciais`. A lista, o detalhe e a edição compartilham as mesmas peças.

**Comunicação entre componentes:**

| Direção | Mecanismo | Exemplo no projeto |
|---------|-----------|--------------------|
| Pai → filho | **props** | `ListaSenhasPage` passa `senhas` para `TabelaSenhas` |
| Filho → pai | **funções recebidas por props** (callbacks) | `TabelaSenhas` chama `onExcluir(senha)`; `FiltrosSenhas` chama `onChange(novosFiltros)` |
| Pai → filho (conteúdo) | **`children`** | `Cartao` recebe o conteúdo e os botões do cabeçalho |
| Qualquer ponto da árvore | **Context** | qualquer página chama `useAvisos().sucesso("...")` sem receber nada por props |

Os dados fluem **em um só sentido**: o estado fica no componente mais alto que precisa dele e desce por
props; quem está embaixo só pede mudanças pelos callbacks.

---

## 3. Como o React organiza o estado

Estado é o dado que, ao mudar, faz a tela ser redesenhada. A regra seguida: **colocar cada estado no menor
lugar que o enxerga**.

| Tipo de estado | Onde vive | Ferramenta | Exemplo |
|----------------|-----------|------------|---------|
| **Local** | no próprio componente | `useState` | texto digitado em `SenhaForm`, erros dos campos, "enviando" |
| **Elevado** (*lifting state up*) | no pai comum | `useState` na página | `filtros` em `ListaSenhasPage` (usados pelo hook e por `FiltrosSenhas`) |
| **Global** | acima de todas as páginas | `Context` + `useReducer` | avisos de sucesso/erro (`ToastContext.tsx`) |
| **De servidor** (dados da API) | em um hook | `useRequisicao` / `useSenhas` / `useSenha` | `{ status: carregando \| sucesso \| erro, dados }` |
| **Da URL** | no roteador | `useParams` | o `id` em `/senhas/:id` |

- **Estado de servidor** é tratado como um estado de três valores. `useRequisicao` cancela a requisição
  anterior quando os filtros mudam (uma resposta antiga nunca sobrescreve a nova) e devolve `recarregar()`.
- **`useReducer`** gerencia a lista de avisos porque há mais de uma ação (adicionar e remover).
- **Efeitos** (`useEffect`) são usados só para sincronizar com o mundo externo: buscar dados, temporizadores.

---

## 4. Consumo da API própria

```
componente ──► hook (useSenhas) ──► service (senhasService) ──► http.ts (fetch) ──► API Django
```

- `services/http.ts` é o único lugar que usa `fetch`. Ele transforma qualquer falha em um `ApiError`
  (`status`, `codigo`, `detalhes`), com `status = 0` quando não há resposta (servidor fora do ar).
- `services/senhasService.ts` tem uma função por endpoint: `listarSenhas`, `obterSenha`, `criarSenha`,
  `atualizarSenha` (PATCH), `removerSenha` e `chamarProxima`.
- Endereço da API: variável `VITE_API_URL` (padrão `http://127.0.0.1:8001/api`).
- **CORS** (Aula 25): front e API têm origens diferentes (portas 5173 e 8001), então a API precisa autorizar
  o front. Foi adicionado o middleware `api/fila/cors.py`, que libera **somente** as origens de
  `CORS_ALLOWED_ORIGINS` (padrão `http://localhost:5173` e `http://127.0.0.1:5173`) e responde ao
  *preflight* (`OPTIONS`) exigido por PATCH, PUT, DELETE e corpo JSON. Para outra origem:
  `CORS_ALLOWED_ORIGINS=https://meuapp.com python manage.py runserver 8001`.

---

## 5. Carregamento e erros

| Situação | Como a interface reage |
|----------|------------------------|
| Buscando dados | `Carregando` (spinner); ao mudar um filtro, a lista anterior fica esmaecida em vez de sumir |
| Operação em andamento | `Botao carregando` mostra spinner e bloqueia cliques repetidos |
| Lista vazia | `EstadoVazio`, com mensagem diferente quando há filtro ativo |
| API fora do ar (`status 0`) | `MensagemErro` "Sem conexão com o servidor" + **Tentar novamente** |
| Senha inexistente (404) | `MensagemErro` "Não encontrado" com a mensagem da API, sem botão de repetir |
| Erro de validação do servidor (400) | mensagem junto do campo (`detalhes.nome`) |
| Outros erros ao salvar | aviso no formulário; **o que foi digitado é mantido** |
| Erro ao excluir / chamar próxima | aviso de erro (toast) |
| Sucesso | aviso (toast) com o resultado |

---

## 6. Formulários

`SenhaForm` usa **inputs controlados** (o valor vem do estado e cada tecla o atualiza):

- Valida no navegador as mesmas regras da API (`utils/validacao.ts`: 3 a 30 letras minúsculas), ao sair do
  campo e ao enviar. Dados inválidos **não geram requisição**. O servidor valida de novo, que é quem garante.
- Erros ligados ao campo por `aria-describedby`/`aria-invalid`; foco volta ao campo inválido.
- Na **edição**, o tipo fica bloqueado (a API não permite alterá-lo) e senha já atendida não é editável.

---

## 7. Atualização da interface após o CRUD

| Operação | Chamada | O que a tela faz |
|----------|---------|------------------|
| Consultar | `GET /senhas/?tipo=&atendida=&nome=` | tabela com filtros (nome com *debounce* de 300 ms) |
| Visualizar | `GET /senhas/{id}/` | `/senhas/:id` mostra os detalhes vindos do servidor |
| Criar | `POST /senhas/` | aviso "Senha A-001 emitida…" e abre `/senhas/:id` da nova senha |
| Editar | `PATCH /senhas/{id}/` | aviso e volta para os detalhes, já com o nome novo |
| Excluir | `DELETE /senhas/{id}/` | confirmação em diálogo; a lista é **recarregada** e a linha some. Na tela de detalhes, volta para a lista |
| Chamar próxima | `POST /atendimentos/` | aviso "Chamando P-001 — caio." e a lista é recarregada (senha passa a *Atendida*) |

Depois de cada operação a interface mostra o que o **servidor** tem, e não uma suposição local.

---

## 8. Estrutura de arquivos

```
web/
├── package.json  vite.config.ts  tsconfig.json  index.html  .env.example
└── src/
    ├── main.tsx  App.tsx  index.css  types.ts
    ├── telas.css    estilos do quiosque, painel, TV e relatórios (vindos de public.css/admin.css)
    ├── services/    http.ts  senhasService.ts  painelService.ts  relatorioService.ts
    ├── hooks/       useRequisicao.ts  useSenhas.ts  useDebounce.ts  usePainel.ts  useAgora.ts
    ├── context/     ToastContext.tsx
    ├── utils/       validacao.ts  formatar.ts
    ├── components/  Layout  LayoutPublico  Botao  Cartao  Campo  Badge  Estados  Feedback  ConfirmDialog
    │                FiltrosSenhas  TabelaSenhas  DetalhesSenha  SenhaForm  GraficoLinhas  RelatorioPartes
    └── pages/       QuiosquePage  PainelAtendentePage  TvPage  RelatoriosPage
                     ListaSenhasPage  DetalheSenhaPage  NovaSenhaPage  EditarSenhaPage  NaoEncontradaPage
```

---

## 9. Requisitos da etapa e onde estão

| Requisito | Onde |
|-----------|------|
| Componentização | seção 2; `components/` e `pages/` |
| Reutilização de componentes | `SenhaForm` (criar/editar), `Botao`, `Cartao`, `Campo`, badges, estados |
| Comunicação entre componentes | props, callbacks (`onExcluir`, `onChange`), `children`, Context |
| Gerenciamento de estado | seção 3; `useState`, `useReducer`, Context, hooks de dados |
| Consumo da API própria | `services/`; seção 4 (CORS incluso) |
| Estados de carregamento | `Carregando`, `Botao carregando`, lista esmaecida |
| Tratamento de erros | `ApiError`, `MensagemErro`, erros por campo, toasts (seção 5) |
| Formulários | `SenhaForm` (seção 6) |
| Atualização após CRUD | seção 7 |
| Jornada consultar → visualizar → criar → editar → excluir | seção 7 |

---

## 10. Como executar

São três partes: banco, API e interface.

```bash
# 1) Banco (PostgreSQL) — ver docs/etapa-07.md
cd api && docker compose up -d

# 2) API (porta 8001)
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 8001

# 3) Interface React (porta 5173), em outro terminal
cd web
npm install
npm run dev
```

Abra **http://localhost:5173**. Para gerar a versão de produção: `npm run build` (já roda a checagem de tipos).

Se aparecer "Sem conexão com o servidor", confira se a API está rodando na porta 8001 e se a interface está
em `localhost:5173` ou `127.0.0.1:5173` (as origens liberadas no CORS).

---

## 11. Telas portadas da etapa 5

Todas as telas que estavam em `src/` (HTML/JS com serviço simulado) agora existem no React e usam a API
Django/PostgreSQL. O visual é o mesmo: `telas.css` reaproveita as regras de `public.css` e `admin.css`.

| Rota | Tela original | O que usa da API |
|------|---------------|------------------|
| `/quiosque` | `quiosque-cliente.html` | `POST /api/senhas/` — valida o nome (`^[a-z]{3,30}$`), mostra carregando/sucesso/erro e **preserva o nome** em caso de erro |
| `/painel` | `painel-atendente.html` | `GET /api/painel/` (a cada 5 s) e `POST /api/atendimentos/` ("Chamar Próximo") |
| `/tv` | `tv-monitoramento.html` | `GET /api/painel/` (a cada 3 s); sem menu; mantém o último dado se a rede cair e avisa "Sem conexão" |
| `/relatorios` | `relatorios.html` | `GET /api/relatorios/?de=&ate=`, `POST /api/relatorios/importacao/`, `DELETE /api/relatorios/exemplos/` |

**Gráfico "Senhas por Dia".** `GraficoLinhas.tsx` é o gráfico SVG da etapa 5 reescrito como componente
(sem biblioteca): eixo de tempo real, linhas Normais / Preferenciais / Total, tooltip no mouse, toque e
teclado (setas, `Home`, `End`, `Esc`) e redesenho ao mudar a largura. O seletor *Emitidas / Atendidas*
e a legenda são componentes à parte; o estado (`metrica`) fica em `RelatoriosPage`.

**Relatórios.** Período padrão de 30 dias, validação (data inicial ≤ final), proteção contra resposta antiga
(cancelamento via `AbortController`), botão *Tentar novamente*, importar/remover dados de exemplo (o arquivo
`public/data/historico-exemplo.json` é lido com `fetch()` e enviado à API), **Simular falha de comunicação**
(enquanto marcada, toda requisição falha como se a rede tivesse caído, como no original) e *Exportar PDF* (`window.print()`).

**Por que polling.** A etapa 5 usava eventos do `localStorage` para a TV acompanhar o painel. Com uma API HTTP
não há esse canal, então `usePainel` pergunta de tempos em tempos (`setInterval` dentro de um `useEffect`, com
limpeza ao sair da tela).

### Novo endpoint: `GET /api/painel/?limite=N`

Uma única chamada alimenta a TV e o painel do atendente:

```json
{
  "atual": { "id": 3, "codigo": "P-001", "nome": "caio", "...": "..." },
  "proxima": { "codigo": "P-002", "...": "..." },
  "fila": [ { "codigo": "P-002" }, { "codigo": "A-001" } ],
  "total": 4, "preferenciais": 1, "normais": 3,
  "ultimasChamadas": [ { "codigo": "P-001" } ],
  "esperaMediaMs": 8200,
  "atualizadoEm": "2026-12-04T19:05:26-03:00"
}
```

`atual` é a última senha chamada (ordenada por `atendida_em`), `fila` já vem na ordem da regra 2 preferenciais :
1 normal (limitada por `limite`, padrão 10, máximo 200) e `esperaMediaMs` é a média de espera de quem está
aguardando agora. Fica em `views.ver_painel` → `services.painel` → `repositorio.ultimas_atendidas`.

## 12. Escopo

A jornada de **senhas** (consultar, visualizar, criar, editar, excluir) e as telas de **quiosque, painel,
TV e relatórios** estão no React. Os arquivos antigos de `src/` ficam como referência histórica das etapas 1–5.
