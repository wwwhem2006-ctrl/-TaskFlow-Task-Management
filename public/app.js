const STORAGE_KEY = 'practice-tasks';

const form = document.getElementById('form');
const input = document.getElementById('text');
const addButton = document.getElementById('add-btn');
const list = document.getElementById('list');
const messageEl = document.getElementById('message');
const taskCountEl = document.getElementById('task-count');
const emptyStateEl = document.getElementById('empty-state');
const dbStatusEl = document.getElementById('db-status');

let tasks = [];
let messageTimer = null;

/**
 * Supplied load helper preserved from starter skeleton.
 */
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (Array.isArray(saved)) {
      return saved.filter((x) => typeof x === 'string');
    }
  } catch {
    return [];
  }
  return [];
}

/**
 * Supplied save helper preserved from starter skeleton.
 * Keeps localStorage synchronized with authoritative MongoDB task records.
 */
function save() {
  const texts = tasks.map((item) =>
    typeof item === 'string' ? item : item.text
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(texts));
}

function showMessage(text, type = 'info') {
  if (messageTimer) {
    clearTimeout(messageTimer);
    messageTimer = null;
  }

  messageEl.textContent = text;
  messageEl.className = text ? `message message-${type}` : 'message';

  if (text && type === 'success') {
    messageTimer = setTimeout(() => {
      messageEl.textContent = '';
      messageEl.className = 'message';
    }, 3500);
  }
}

function updateCounter() {
  const count = tasks.length;
  taskCountEl.textContent = `${count} ${count === 1 ? 'task' : 'tasks'}`;
  emptyStateEl.hidden = count > 0;
}

function formatTimestamp(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function render() {
  list.replaceChildren();
  updateCounter();

  tasks.forEach((task) => {
    const row = document.createElement('li');
    row.className = 'task-item';

    const content = document.createElement('div');
    content.className = 'task-content';

    const textSpan = document.createElement('span');
    textSpan.className = 'task-text';
    textSpan.textContent = typeof task === 'string' ? task : task.text;
    content.append(textSpan);

    const formattedTime = formatTimestamp(task.createdAt);
    if (formattedTime) {
      const timeEl = document.createElement('time');
      timeEl.className = 'task-time';
      timeEl.dateTime = task.createdAt;
      timeEl.textContent = formattedTime;
      content.append(timeEl);
    }

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn-delete';
    button.textContent = 'Delete';
    button.setAttribute(
      'aria-label',
      `Delete task: ${typeof task === 'string' ? task : task.text}`
    );
    button.onclick = () => handleDelete(task._id, button);

    row.append(content, button);
    list.append(row);
  });
}

async function refreshHealthStatus() {
  const statusTextEl = dbStatusEl.querySelector('.status-text');
  try {
    const response = await fetch('/api/health');
    const data = await response.json();
    const isConnected = Boolean(data?.database?.connected);

    if (isConnected) {
      dbStatusEl.className = 'status-badge status-connected';
      statusTextEl.textContent = 'MongoDB Connected';
      dbStatusEl.title = 'Backend connected to MongoDB';
    } else {
      dbStatusEl.className = 'status-badge status-disconnected';
      statusTextEl.textContent = 'MongoDB Disconnected';
      dbStatusEl.title =
        data?.database?.error || 'MongoDB connection is unavailable';
    }
    return isConnected;
  } catch {
    dbStatusEl.className = 'status-badge status-disconnected';
    statusTextEl.textContent = 'Server Unreachable';
    dbStatusEl.title = 'Could not reach /api/health';
    return false;
  }
}

async function fetchTasks() {
  // Exercise supplied load helper at startup before syncing with MongoDB
  load();

  try {
    const response = await fetch('/api/tasks');
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data?.error || 'Failed to load tasks from the database.');
    }

    tasks = Array.isArray(data.tasks) ? data.tasks : [];
    save();
    render();
  } catch (err) {
    tasks = [];
    render();
    showMessage(
      err.message || 'Unable to retrieve tasks. Check database connection.',
      'error'
    );
  }
}

async function handleDelete(taskId, button) {
  if (!taskId) {
    showMessage('Cannot delete task: missing task identifier.', 'error');
    return;
  }

  button.disabled = true;
  button.textContent = 'Deleting...';

  try {
    const response = await fetch(`/api/tasks/${encodeURIComponent(taskId)}`, {
      method: 'DELETE',
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data?.error || 'Failed to delete task.');
    }

    tasks = tasks.filter((item) => item._id !== taskId);
    save();
    render();
    showMessage('Task deleted.', 'success');
  } catch (err) {
    button.disabled = false;
    button.textContent = 'Delete';
    showMessage(err.message || 'Failed to delete task.', 'error');
    refreshHealthStatus();
  }
}

form.onsubmit = async (e) => {
  e.preventDefault();

  const text = input.value.trim();
  if (!text) {
    showMessage('Task cannot be empty or whitespace-only.', 'error');
    input.focus();
    return;
  }

  addButton.disabled = true;
  addButton.textContent = 'Adding...';

  try {
    const response = await fetch('/api/tasks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text }),
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data?.error || 'Failed to save task.');
    }

    tasks.unshift(data.task);
    save();
    render();
    input.value = '';
    input.focus();
    showMessage('Task added and saved.', 'success');
  } catch (err) {
    showMessage(err.message || 'Database error while adding task.', 'error');
    refreshHealthStatus();
  } finally {
    addButton.disabled = false;
    addButton.textContent = 'Add Task';
  }
};

async function init() {
  await refreshHealthStatus();
  await fetchTasks();
}

init();
