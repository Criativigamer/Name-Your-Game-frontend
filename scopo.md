# Documentação do Frontend — Name Your Game

protótipo do layout: https://www.figma.com/design/6H31ogoT3Vpe0mFjWrF9eD/Name-Your-Game?node-id=0-1&p=f&t=4gkCgLcifhEkIsoI-0

Este documento complementa o `scopo.md` do backend. Ideia central do jogo: **o jogador cria quase todos os nomes e envia quase todas as imagens**; o frontend é a camada que coleta esses uploads e os exibe nos espaços antes vazios.

---

## Stack e Convenções

| Item         | Definição                                                          |
|--------------|--------------------------------------------------------------------|
| Framework    | Next.js (App Router) com JavaScript (`jsconfig.json`)              |
| Estilo       | CSS global (`globals.css`) + CSS Modules por componente            |
| Estado       | React Context (conta/run) + hooks locais                           |
| API          | Backend Node.js/Express (ver `scopo.md` do backend)                |
| Imagens      | Servidas pelo backend a partir de `/uploads/<contaId>/<uuid>.ext`  |
| Idioma da UI | Português (rótulos como "Nome" e "Aparência" do protótipo)         |

---

## Requisitos Funcionais

| ID       | Descrição                                                                                     | Telas/Componentes                    | RF do backend |
|----------|-----------------------------------------------------------------------------------------------|--------------------------------------|---------------|
| RFF001   | Formulários de cadastro e login                                                               | Login, Cadastro                      | RF005         |
| RFF002   | Upload de imagem + nome para personagem, inimigo e skill, com pré-visualização                | EditarInimigo, EditarSkill, Upload   | RF001         |
| RFF003   | Exibir imagens e nomes enviados nos espaços da batalha (sprite, inimigo, skills)              | Batalha                              | RF002         |
| RFF004   | Ao repetir um tipo de inimigo, reutilizar imagem/nome já enviados sem novo upload             | EditarInimigo                        | RF003         |
| RFF005   | Exibir as skills do inimigo e animar a ação escolhida pela IA                                 | Batalha                              | RF004         |
| RFF006   | Isolar dados por conta (limpar estado ao deslogar, enviar credenciais em toda requisição)     | AuthContext                          | RF005         |
| RFF007   | Indicar de quem é o turno e bloquear ações do jogador fora da sua vez                         | Batalha, BarraDeTurno                | RF006         |
| RFF008   | Menu de runs: começar, continuar e resetar (com confirmação)                                  | Runs                                 | RF007         |
| RFF009   | Sprite do personagem alterna entre `idle`, `act` e `down`; inimigo entre `idle` e `act`       | Sprite                               | RF002         |
| RFF010   | Barras de HP/MP (formato `100/100`) para personagem e inimigo                                 | BarraStatus                          | RF002         |

---

## Requisitos Não Funcionais

| ID       | Categoria     | Descrição                                                                               |
|----------|---------------|-----------------------------------------------------------------------------------------|
| RNFF001  | Software      | Next.js com App Router, JavaScript, Node.js compatível com o backend                    |
| RNFF002  | Usabilidade   | Layout responsivo; batalha utilizável em desktop e mobile                               |
| RNFF003  | Desempenho    | Pré-carregar imagens `idle/act/down` para evitar flicker nas trocas de sprite           |
| RNFF004  | Segurança     | Validar tipo (`png`, `jpg`, `gif`, `webp`) e tamanho do arquivo antes do envio          |
| RNFF005  | Robustez      | Imagem ausente/quebrada cai para um placeholder; `img_act`/`img_down` padrão = `img_idle` |
| RNFF006  | —             | A definir                                                                               |

---

## Casos de Uso (Telas)

| ID     | Tela                  | Ator    | Descrição resumida                                                       | Requisitos      | UC do backend |
|--------|-----------------------|---------|--------------------------------------------------------------------------|-----------------|---------------|
| UCF001 | Cadastro              | Jogador | Formulário de nome, e-mail e senha                                       | RFF001, RFF006  | UC001         |
| UCF002 | Login                 | Jogador | Formulário de acesso à conta                                             | RFF001, RFF006  | UC002         |
| UCF003 | Novo Inimigo (editar) | Jogador | Campos **Nome** e **Aparência** (upload); reaproveita tipo já enviado    | RFF002, RFF004  | UC003         |
| UCF004 | Menu de Runs          | Jogador | Lista runs da conta; ações começar, continuar, resetar                   | RFF008          | UC004–UC006   |
| UCF005 | Batalha               | Jogador | Combate por turnos com sprites, barras e skills                          | RFF003, 005, 007, 009, 010 | UC005 |
| UCF006 | Skill                 | Jogador | Nome e imagem editáveis; efeito exibido, **não editável**                | RFF002          | UC003         |

---

## Telas (baseadas no protótipo)

### 1. Batalha (`/run/[runId]`)
Elementos identificados no layout:

- **Sprite base do personagem** (usa a imagem da skill/ataque durante a ação)
- **Imagem do ataque/skill** em execução
- **Nomes das skills** do personagem (botões de ação)
- **Imagem do inimigo** e **skills do inimigo**
- **Três barras `100/100`**: HP do personagem, MP do personagem e HP do inimigo
  *(o protótipo mostra três; confirmar no Figma se a terceira é HP inimigo ou outro recurso)*

Comportamento:
- Turno do jogador: habilita os botões de skill; skill sem MP suficiente (`cost > mp`) fica desabilitada.
- Turno do inimigo: botões bloqueados; sprite do inimigo vai para `act` e a skill escolhida pela IA é exibida.
- HP do personagem em 0 → sprite `down`, fim da run; HP do inimigo em 0 → próximo inimigo.

### 2. Editar Inimigo (`/inimigo/novo`)
- Título: **New Enemy**
- Campo **Nome** (texto)
- Campo **Aparência** (upload de imagem `idle`, opcional `act`) com pré-visualização
- Se o `tipo` já existir na conta, preencher automaticamente com os assets enviados (RFF004)

### 3. Skill (modal ou `/skill/[id]`)
- **Nome da skill** (editável)
- **Efeito da skill** (somente leitura: `dmg`, `cost`, `descricao`)
- **Imagem da skill** (upload)

### 4. Autenticação (`/login`, `/cadastro`)
Não consta no protótipo exibido nos PDFs; layout a definir.

### 5. Menu de Runs (`/runs`)
Não consta no protótipo exibido nos PDFs; layout a definir.

---

## Rotas (App Router)

| Rota               | Arquivo                                  | Tela              |
|--------------------|------------------------------------------|-------------------|
| `/`                | `app/page.js`                            | Redireciona para `/runs` ou `/login` |
| `/login`           | `app/login/page.js`                      | Login             |
| `/cadastro`        | `app/cadastro/page.js`                   | Cadastro          |
| `/runs`            | `app/runs/page.js`                       | Menu de Runs      |
| `/run/[runId]`     | `app/run/[runId]/page.js`                | Batalha           |
| `/inimigo/novo`    | `app/inimigo/novo/page.js`               | Novo Inimigo      |
| `/skill/[skillId]` | `app/skill/[skillId]/page.js`            | Skill             |

---

## Componentes

| Componente       | Responsabilidade                                                               |
|------------------|--------------------------------------------------------------------------------|
| `Sprite`         | Renderiza imagem com estado (`idle`/`act`/`down`) e placeholder                |
| `BarraStatus`    | Barra com valor `atual/máximo` (HP e MP)                                       |
| `SkillBotao`     | Nome + imagem da skill; estados habilitado/desabilitado                        |
| `UploadImagem`   | Seleção de arquivo, validação, pré-visualização e envio                        |
| `CampoTexto`     | Input de nome padronizado                                                      |
| `BarraDeTurno`   | Indica de quem é o turno atual                                                 |
| `ConfirmaModal`  | Confirmação para resetar run                                                   |
| `AuthProvider`   | Contexto de conta logada                                                       |
| `RunProvider`    | Contexto da run ativa (personagem, inimigos, turno)                            |

---

## Integração com a API

Endpoints sugeridos, a alinhar com os `routes` do backend:

| Ação                      | Método e rota                     | Origem   |
|---------------------------|-----------------------------------|----------|
| Cadastro                  | `POST /contas`                    | UC001    |
| Login                     | `POST /contas/login`              | UC002    |
| Listar/criar run          | `GET/POST /runs`                  | UC004/05 |
| Resetar run               | `POST /runs/:id/resetar`          | UC006    |
| Estado da run             | `GET /runs/:id`                   | UC005    |
| Criar inimigo (upload)    | `POST /enemies` (multipart)       | UC003    |
| Editar skill              | `PATCH /skills/:id` (multipart)   | RF001    |
| Editar personagem         | `PATCH /personagens/:id` (multipart) | RF001 |
| Usar skill / avançar turno| `POST /runs/:id/turno`            | RF006    |

Observações:
- Uploads usam `multipart/form-data`; imagens retornadas como caminho relativo a `/uploads/<contaId>/<uuid>.<ext>`.
- Definir a URL base em variável de ambiente (`NEXT_PUBLIC_API_URL`).
- Autenticação (sessão/cookie ou token) a definir junto ao backend.

---

# Estrutura de Arquivos Proposta

```
C:.
│   scopo.md
│
└───frontend
    │   .env.local                      (NEXT_PUBLIC_API_URL)
    │   .gitignore
    │   jsconfig.json
    │   next.config.mjs                 (domínio das imagens do backend)
    │   package.json
    │   README.md
    │
    ├───public
    │       placeholder.png             (imagem padrão quando não há upload)
    │
    └───src
        ├───app
        │   │   favicon.ico
        │   │   globals.css
        │   │   layout.js               (providers e estrutura base)
        │   │   page.js                 (redirecionamento inicial)
        │   │
        │   ├───login/page.js
        │   ├───cadastro/page.js
        │   ├───runs/page.js
        │   ├───run/[runId]/page.js     (Batalha)
        │   ├───inimigo/novo/page.js
        │   └───skill/[skillId]/page.js
        │
        ├───components
        │       Sprite.js
        │       BarraStatus.js
        │       SkillBotao.js
        │       UploadImagem.js
        │       CampoTexto.js
        │       BarraDeTurno.js
        │       ConfirmaModal.js
        │
        ├───context
        │       AuthContext.js
        │       RunContext.js
        │
        ├───services
        │       api.js                  (fetch base + tratamento de erro)
        │       conta.service.js
        │       run.service.js
        │       enemy.service.js
        │       personagem.service.js
        │       skill.service.js
        │
        ├───hooks
        │       useBatalha.js           (turnos, animações, estado dos sprites)
        │       useUpload.js
        │
        └───utils
                imagem.js               (validação de tipo/tamanho, URL final)
```

---

### Estrutura de Arquivos REAL

```
C:.
│   CONTRIBUTING.md
│   scopo.md
│   
└───frontend
    │   .env.local
    │   .gitignore
    │   jsconfig.json
    │   next.config.mjs
    │   package-lock.json
    │   package.json
    │   README.md
    │   
    ├───public
    │       file.svg
    │       globe.svg
    │       next.svg
    │       vercel.svg
    │       window.svg
    │       
    └───src
        ├───app
        │   │   favicon.ico
        │   │   globals.css
        │   │   layout.js
        │   │   page.js
        │   │   
        │   ├───cadastro
        │   │       page.js
        │   │       
        │   ├───inimigo
        │   │   └───novo
        │   │           page.js
        │   │           
        │   ├───login
        │   │       page.js
        │   │       
        │   ├───run
        │   │   └───[runId]
        │   │           page.js
        │   │           
        │   ├───runs
        │   │       page.js
        │   │       
        │   └───skill
        │       └───[skillId]
        │               page.js
        │               
        ├───components
        │       BarraDeTurno.js
        │       BarraStatus.js
        │       CampoTexto.js
        │       ConfirmaModal.js
        │       SkillBotao.js
        │       Sprite.js
        │       UploadImagem.js
        │       
        ├───context
        │       AuthContext.js
        │       RunContext.js
        │       
        ├───hooks
        │       useBatalha.js
        │       useUpload.js
        │       
        ├───services
        │       api.js
        │       conta.service.js
        │       enemy.service.js
        │       personagem.service.js
        │       run.service.js
        │       skill.service.js
        │       
        └───utils
                imagem.js
```

Arquivos `public/file.svg`, `globe.svg`, `next.svg`, `vercel.svg` e `window.svg` são do template do Next.js e podem ser removidos.

---

## Pontos em Aberto

- Terceira barra `100/100` do protótipo: confirmar o que representa.
- O cadastro do backend (UC001) cita "nome e senha", mas a entidade Conta também tem `email`: definir se o formulário pede e-mail.
- Inimigo no backend não possui `hp`, `mp` nem `img_down`: definir como a barra do inimigo e a derrota dele aparecem na tela.
- Layouts de login, cadastro e menu de runs ainda não existem no protótipo.
- Mecanismo de autenticação (cookie de sessão ou token).
- RNFF006 a definir.