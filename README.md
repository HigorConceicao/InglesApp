# InglesApp

App para aprender os 100 verbos mais usados em inglês, um por dia.

- Trilha de 100 dias: vocabulário, preposições, exemplos nos 3 tempos, 3 textos com palavras clicáveis, exercícios, fala e escrita
- Revisão espaçada (flashcards) com as palavras dos dias concluídos e as que você salva
- Sequência diária, XP e meta diária
- 100 verbos conjugados em todas as pessoas, com diálogos
- 100 adjetivos e 100 substantivos com áudio

## Stack
React + Vite + Tailwind (client) · Express + MongoDB (server). O `client/dist` já vai pronto no repositório.

## Variáveis no Railway
| Nome | Para quê |
|---|---|
| `MONGODB_URI` | conexão do MongoDB Atlas |
| `MONGODB_DB` | nome do banco (padrão `inglesapp`) |
| `APP_PASSWORD` | senha para entrar no app |
| `SESSION_SECRET` | frase aleatória para assinar o login |

## Rodar localmente
```bash
npm install
npm start            # http://localhost:3000
npm run build:client # recompila o front depois de mudar algo em client/src
```
