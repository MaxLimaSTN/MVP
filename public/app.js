const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const categorySelect = document.getElementById('category-select');
const dueDateInput = document.getElementById('due-date');
const searchInput = document.getElementById('search-input');
const taskList = document.getElementById('task-list');
const taskSummary = document.getElementById('task-summary');
const taskTemplate = document.getElementById('task-template');
const filterButtons = document.querySelectorAll('.filter-button');

const state = {
  status: 'all',
  search: ''
};

function buildApiUrl() {
  const url = new URL('/api/tasks', window.location.origin);
  url.searchParams.set('status', state.status);
  url.searchParams.set('search', state.search);
  return url;
}

async function loadTasks() {
  const response = await fetch(buildApiUrl());
  const tasks = await response.json();

  taskList.innerHTML = '';
  updateSummary(tasks);

  if (tasks.length === 0) {
    taskList.innerHTML = '<p class="empty">Sem tarefas no momento. Crie uma nova tarefa acima.</p>';
    return;
  }

  tasks.forEach(renderTask);
}

function updateSummary(tasks) {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.done).length;
  const pending = total - completed;

  taskSummary.innerHTML = `
    <div class="summary-card">
      <strong>${total}</strong>
      <span>Total de tarefas</span>
    </div>
    <div class="summary-card">
      <strong>${pending}</strong>
      <span>Pendentes</span>
    </div>
    <div class="summary-card">
      <strong>${completed}</strong>
      <span>Concluídas</span>
    </div>
  `;
}

function formatDate(value) {
  if (!value) return 'Sem data';
  return new Date(value).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

function renderTask(task) {
  const fragment = taskTemplate.content.cloneNode(true);
  const item = fragment.querySelector('.task-item');
  const checkbox = fragment.querySelector('.task-toggle');
  const text = fragment.querySelector('.task-text');
  const category = fragment.querySelector('.task-category');
  const dueDate = fragment.querySelector('.task-dueDate');
  const button = fragment.querySelector('.task-remove');

  checkbox.checked = task.done;
  text.textContent = task.text;
  category.textContent = task.category;
  dueDate.textContent = `Prazo: ${formatDate(task.dueDate)}`;
  item.dataset.id = task.id;
  item.classList.toggle('done', task.done);

  checkbox.addEventListener('change', () => toggleDone(task.id, checkbox.checked));
  button.addEventListener('click', () => removeTask(task.id));

  taskList.appendChild(fragment);
}

async function addTask() {
  const text = taskInput.value.trim();
  const category = categorySelect.value;
  const dueDate = dueDateInput.value || null;

  if (!text) {
    alert('Digite o texto da tarefa para continuar.');
    return;
  }

  const response = await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, category, dueDate })
  });

  if (!response.ok) {
    const error = await response.json();
    alert(error.error || 'Não foi possível adicionar a tarefa.');
    return;
  }

  taskForm.reset();
  await loadTasks();
}

async function toggleDone(id, done) {
  await fetch(`/api/tasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ done })
  });

  await loadTasks();
}

async function removeTask(id) {
  await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
  await loadTasks();
}

function updateFilterButtons() {
  filterButtons.forEach((button) => {
    button.classList.toggle('active', button.dataset.filter === state.status);
  });
}

searchInput.addEventListener('input', (event) => {
  state.search = event.target.value.trim();
  loadTasks();
});

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    state.status = button.dataset.filter;
    updateFilterButtons();
    loadTasks();
  });
});

taskForm.addEventListener('submit', (event) => {
  event.preventDefault();
  addTask();
});

loadTasks();
