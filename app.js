// ===== STATE =====
let tasks = [];
let nextId = 1;

// ===== DOM ELEMENTS =====
const taskInput = document.getElementById('taskInput');
const addBtn    = document.getElementById('addBtn');
const taskList  = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const totalCount = document.getElementById('totalCount');
const doneCount  = document.getElementById('doneCount');
const progressFill = document.getElementById('progressFill');

// ===== INIT =====
function init() {
  renderList();

  addBtn.addEventListener('click', handleAdd);
  taskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleAdd();
  });
}

// ===== ADD TASK =====
function handleAdd() {
  const text = taskInput.value.trim();
  if (!text) {
    taskInput.focus();
    taskInput.style.animation = 'shake 0.3s ease';
    setTimeout(() => taskInput.style.animation = '', 300);
    return;
  }

  const task = {
    id: nextId++,
    text: text,
    done: false,
    createdAt: new Date()
  };

  tasks.push(task);
  taskInput.value = '';
  taskInput.focus();

  renderList();
}

// ===== DELETE TASK =====
function handleDelete(id) {
  const item = document.querySelector(`[data-id="${id}"]`);
  if (item) {
    item.classList.add('removing');
    item.addEventListener('animationend', () => {
      tasks = tasks.filter(t => t.id !== id);
      renderList();
    }, { once: true });
  }
}

// ===== TOGGLE DONE =====
function handleToggle(id) {
  tasks = tasks.map(t => t.id === id ? { ...t, done: !t.done } : t);
  renderList();
}

// ===== RENDER =====
function renderList() {
  // Update stats
  const total = tasks.length;
  const done  = tasks.filter(t => t.done).length;
  totalCount.textContent = total;
  doneCount.textContent  = done;

  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  progressFill.style.width = pct + '%';

  // Clear list (preserve empty state element)
  const items = taskList.querySelectorAll('.task-item');
  items.forEach(el => el.remove());

  if (tasks.length === 0) {
    emptyState.style.display = 'flex';
    return;
  }

  emptyState.style.display = 'none';

  tasks.forEach((task, index) => {
    const li = document.createElement('li');
    li.classList.add('task-item');
    if (task.done) li.classList.add('completed');
    li.dataset.id = task.id;

    li.innerHTML = `
      <button class="task-check" title="Đánh dấu hoàn thành" aria-label="Toggle task"></button>
      <span class="task-number">${String(index + 1).padStart(2, '0')}</span>
      <span class="task-text">${escapeHtml(task.text)}</span>
      <button class="delete-btn" title="Xóa công việc" aria-label="Delete task">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
        </svg>
      </button>
    `;

    // Event listeners
    li.querySelector('.task-check').addEventListener('click', () => handleToggle(task.id));
    li.querySelector('.delete-btn').addEventListener('click', () => handleDelete(task.id));

    taskList.appendChild(li);
  });
}

// ===== UTILS =====
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// Shake keyframe injected via JS for simplicity
const style = document.createElement('style');
style.textContent = `
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    25%       { transform: translateX(-6px); }
    75%       { transform: translateX(6px); }
  }
`;
document.head.appendChild(style);

// ===== START =====
init();
