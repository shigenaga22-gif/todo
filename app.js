const STORAGE_KEY = 'todos';

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');
const empty = document.getElementById('empty');
const remaining = document.getElementById('remaining');
const filterButtons = document.querySelectorAll('.filters button');

let todos = load();
let currentFilter = 'all';

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch {
    // localStorage が使えない環境では保存をスキップする
  }
}

function addTodo(text) {
  todos.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2), text, completed: false });
  save();
  render();
}

function toggleTodo(id) {
  const todo = todos.find((t) => t.id === id);
  if (!todo) return;
  todo.completed = !todo.completed;
  save();
  render();
}

function deleteTodo(id) {
  todos = todos.filter((t) => t.id !== id);
  save();
  render();
}

function visibleTodos() {
  if (currentFilter === 'active') return todos.filter((t) => !t.completed);
  if (currentFilter === 'completed') return todos.filter((t) => t.completed);
  return todos;
}

function render() {
  list.innerHTML = '';

  for (const todo of visibleTodos()) {
    const li = document.createElement('li');
    li.className = 'todo-item' + (todo.completed ? ' completed' : '');
    li.dataset.id = todo.id;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.completed;
    checkbox.setAttribute('aria-label', '完了');

    const text = document.createElement('span');
    text.className = 'text';
    text.textContent = todo.text; // textContent で XSS を防ぐ

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'delete';
    del.textContent = '削除';

    li.append(checkbox, text, del);
    list.appendChild(li);
  }

  empty.hidden = list.children.length > 0;
  remaining.textContent = todos.filter((t) => !t.completed).length;
}

form.addEventListener('submit', (e) => {
  e.preventDefault(); // Enter キーでも submit される
  const text = input.value.trim();
  if (!text) return; // 空文字・空白のみは追加しない
  addTodo(text);
  input.value = '';
  input.focus();
});

// イベント委譲でリスト内のクリックをまとめて処理
list.addEventListener('click', (e) => {
  const li = e.target.closest('.todo-item');
  if (!li) return;
  if (e.target.classList.contains('delete')) {
    deleteTodo(li.dataset.id);
  } else if (e.target.matches('input[type="checkbox"], .text')) {
    toggleTodo(li.dataset.id);
  }
});

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    filterButtons.forEach((b) => b.classList.toggle('active', b === btn));
    render();
  });
});

render();
