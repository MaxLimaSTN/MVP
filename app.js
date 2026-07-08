const express = require('express');
const path = require('path');
const tasksRouter = require('./src/tasks.routes');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api/tasks', tasksRouter);

app.use((req, res) => {
  res.status(404).json({ error: 'Recurso não encontrado.' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Erro interno do servidor.' });
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`MVP profissional rodando em http://localhost:${port}`);
});
