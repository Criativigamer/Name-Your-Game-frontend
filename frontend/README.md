# Name Your Game — Frontend

Interface web do RPG de turnos **Name Your Game**, construída com **Next.js (App Router)**, **React 19** e CSS Modules.

## Pré-requisitos

- Node.js 20+
- Backend (`Name-Your-Game`) rodando (por padrão em `http://localhost:3333`)

## Configuração

1. Copie o arquivo de exemplo de variáveis de ambiente:
   ```bash
   cp .env.example .env.local
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```

## Scripts

- `npm run dev` — inicia o servidor de desenvolvimento em `http://localhost:3000`
- `npm run build` — gera o build de produção
- `npm run start` — executa o build de produção
- `npm run lint` — executa a verificação estática com ESLint

## Principais Rotas

- `/login` e `/cadastro` — autenticação por conta (JWT Bearer)
- `/runs` — listagem de runs (começar, continuar, pausar e resetar)
- `/run/[runId]` — tela de batalha por turnos, edição de personagens, inimigo e skills
- `/inimigo/novo?runId=<id>` — personalização de modelos de inimigos por tipo (reutilização por conta)
- `/skill/[skillId]` — visualização/edição avulsa de skill
