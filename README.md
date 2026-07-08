# MVP Profissional de Lista de Tarefas

Este projeto é um MVP funcional e profissional de lista de tarefas construído com Node.js, Express e persistência local em arquivo.

## Funcionalidades

- persistência local com arquivo JSON
- adicionar tarefas com categoria e prazo
- filtrar tarefas por status (todas, pendentes, concluídas)
- buscar tarefas por texto ou categoria
- interface responsiva e profissional
- API REST organizada em rotas separadas

## Como rodar

1. Abra o terminal em `/home/max/Documentos/MVP`
2. Execute `npm install`
3. Execute `npm start`
4. Abra `http://localhost:3000`

## Scripts úteis

- `npm start` - inicia o servidor
- `npm run dev` - inicia o servidor em modo de desenvolvimento com `nodemon`

## Estrutura do projeto

- `app.js` - ponto de entrada do servidor Express
- `src/db.js` - persistência e funções de acesso a dados
- `src/tasks.routes.js` - rotas REST para tarefas
- `public/index.html` - interface do usuário
- `public/app.js` - lógica do frontend para interagir com a API
- `public/styles.css` - estilos modernos e responsivos
- `data/tasks.json` - base local de tarefas persistida em JSON

## Observação

As tarefas agora são mantidas em `data/tasks.json`, então elas permanecem após reiniciar o servidor.
