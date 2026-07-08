const express = require('express');
const { getTasks, getTaskById, createTask, updateTask, deleteTask } = require('./db');

const router = express.Router();
const categories = ['Trabalho', 'Pessoal', 'Estudos', 'Rotina', 'Outros'];

function isValidDate(value) {
  if (!value) return true;
  return !Number.isNaN(Date.parse(value));
}

router.get('/', (req, res) => {
  const status = String(req.query.status || 'all');
  const search = String(req.query.search || '').trim();
  const tasks = getTasks({ status, search });
  res.json(tasks);
});

router.post('/', (req, res) => {
  const text = String(req.body.text || '').trim();
  const category = categories.includes(req.body.category) ? req.body.category : 'Outros';
  const dueDate = req.body.dueDate ? String(req.body.dueDate).trim() : null;

  if (!text) {
    return res.status(400).json({ error: 'O texto da tarefa é obrigatório.' });
  }

  if (!isValidDate(dueDate)) {
    return res.status(400).json({ error: 'Data de conclusão inválida.' });
  }

  const task = createTask({ text, category, dueDate });
  res.status(201).json(task);
});

router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  const task = getTaskById(id);

  if (!task) {
    return res.status(404).json({ error: 'Tarefa não encontrada.' });
  }

  const updates = {};

  if (req.body.hasOwnProperty('text')) {
    const text = String(req.body.text || '').trim();
    if (!text) {
      return res.status(400).json({ error: 'O texto da tarefa não pode ficar vazio.' });
    }
    updates.text = text;
  }

  if (req.body.hasOwnProperty('done')) {
    updates.done = Boolean(req.body.done);
  }

  if (req.body.hasOwnProperty('category')) {
    updates.category = categories.includes(req.body.category) ? req.body.category : 'Outros';
  }

  if (req.body.hasOwnProperty('dueDate')) {
    const dueDate = req.body.dueDate ? String(req.body.dueDate).trim() : null;
    if (!isValidDate(dueDate)) {
      return res.status(400).json({ error: 'Data de conclusão inválida.' });
    }
    updates.dueDate = dueDate;
  }

  const updatedTask = updateTask(id, updates);
  res.json(updatedTask);
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);

  if (!deleteTask(id)) {
    return res.status(404).json({ error: 'Tarefa não encontrada.' });
  }

  res.status(204).send();
});

module.exports = router;
