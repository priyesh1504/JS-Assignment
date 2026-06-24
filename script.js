const CATEGORY_LABELS = {
  personal: 'Personal',
  books:    'Books to Read',
  tobuy:    'To Buy',
  work:     'Work',
  health:   'Health & Fitness',
  other:    'Other',
};
//State
let tasks        = JSON.parse(localStorage.getItem('tasks') ?? '[]');
let activeFilter = 'all';

// Persistence 

function save() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Helpers 
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showError(msg) {
  const el = document.getElementById('errorMsg');
  el.textContent = msg;
  setTimeout(() => (el.textContent = ''), 3000);
}

function updateStats() {
  const total = tasks.length;
  const done  = tasks.filter(t => t.done).length;

  document.getElementById('statsText').textContent = total
    ? `${done} of ${total} completed`
    : '0 tasks';
}
//  Rendering 
function buildTaskElement(task) {
  const li = document.createElement('li');
  if (task.done) li.classList.add('checked');

  li.innerHTML = `
    <div class="task-check ${task.done ? 'done' : ''}" onclick="toggleDone('${task.id}')"></div>
    <div class="task-content">
      <div class="task-text">${escapeHtml(task.text)}</div>
      <span class="cat-tag cat-${task.category}">${CATEGORY_LABELS[task.category]}</span>
    </div>
    <button class="delete-btn" onclick="deleteTask('${task.id}')" title="Delete">×</button>
  `;

  return li;
}

function render() {
  const taskList   = document.getElementById('taskList');
  const emptyState = document.getElementById('emptyState');

  const visible = activeFilter === 'all'
    ? tasks
    : tasks.filter(t => t.category === activeFilter);

  taskList.innerHTML = '';
  emptyState.style.display = visible.length ? 'none' : 'block';

  visible.forEach(task => taskList.appendChild(buildTaskElement(task)));

  updateStats();
  save();
}
// Actions
function addTask() {
  const text     = document.getElementById('taskInput').value.trim();
  const category = document.getElementById('categorySelect').value;

  if (!text && !category) {
    showError('Please enter a task and select a category.');
    return;
  }
  if (!text) {
    showError('Task description cannot be empty.');
    return;
  }
  if (!category) {
    showError('Please select a category for this task.');
    return;
  }

  tasks.unshift({ id: Date.now().toString(), text, category, done: false });

  document.getElementById('taskInput').value      = '';
  document.getElementById('categorySelect').value = '';

  render();
}

function toggleDone(id) {
  tasks = tasks.map(t => t.id === id ? { ...t, done: !t.done } : t);
  render();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  render();
}

function clearDone() {
  tasks = tasks.filter(t => !t.done);
  render();
}

function setFilter(btn) {
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  activeFilter = btn.dataset.filter;
  render();
}

// Init

document.getElementById('taskInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') addTask();
});

render();