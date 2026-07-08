const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'data', 'tasks.json');

function loadData() {
  try {
    const raw = fs.readFileSync(dbPath, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    return { tasks: [] };
  }
}

function saveData(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf-8');
}

function getStorage() {
  const data = loadData();
  data.tasks = data.tasks || [];
  return data;
}

function getNextId(tasks) {
  return tasks.reduce((maxId, task) => Math.max(maxId, task.id), 0) + 1;
}

function normalizeTask(task) {
  return {
    id: task.id,
    text: task.text,
    done: Boolean(task.done),
    category: task.category,
    dueDate: task.dueDate || null,
    createdAt: task.createdAt
  };
}

function getTasks({ status = 'all', search = '' } = {}) {
  const { tasks } = getStorage();
  const normalizedSearch = search.trim().toLowerCase();

  return tasks
    .filter((task) => {
      if (status === 'active' && task.done) return false;
      if (status === 'completed' && !task.done) return false;
      if (!normalizedSearch) return true;
      return (
        task.text.toLowerCase().includes(normalizedSearch) ||
        task.category.toLowerCase().includes(normalizedSearch)
      );
    })
    .sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      return b.createdAt.localeCompare(a.createdAt);
    })
    .map(normalizeTask);
}

function getTaskById(id) {
  const { tasks } = getStorage();
  const task = tasks.find((item) => item.id === id);
  return task ? normalizeTask(task) : null;
}

function createTask({ text, category, dueDate }) {
  const data = getStorage();
  const newTask = {
    id: getNextId(data.tasks),
    text,
    done: false,
    category,
    dueDate: dueDate || null,
    createdAt: new Date().toISOString()
  };

  data.tasks.push(newTask);
  saveData(data);
  return normalizeTask(newTask);
}

function updateTask(id, updates) {
  const data = getStorage();
  const task = data.tasks.find((item) => item.id === id);

  if (!task) {
    return null;
  }

  if (updates.hasOwnProperty('text')) task.text = updates.text;
  if (updates.hasOwnProperty('done')) task.done = Boolean(updates.done);
  if (updates.hasOwnProperty('category')) task.category = updates.category;
  if (updates.hasOwnProperty('dueDate')) task.dueDate = updates.dueDate || null;

  saveData(data);
  return normalizeTask(task);
}

function deleteTask(id) {
  const data = getStorage();
  const lengthBefore = data.tasks.length;
  data.tasks = data.tasks.filter((item) => item.id !== id);

  if (data.tasks.length === lengthBefore) {
    return false;
  }

  saveData(data);
  return true;
}

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask
};
