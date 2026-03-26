let expenses = [];

document.addEventListener('DOMContentLoaded', () => {
  loadFromStorage();
  renderAll();

  document.getElementById('description').addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('amount').focus();
  });
  document.getElementById('amount').addEventListener('keydown', e => {
    if (e.key === 'Enter') addExpense();
  });
});

function addExpense() {
  const descInput   = document.getElementById('description');
  const amountInput = document.getElementById('amount');
  const desc        = descInput.value.trim();
  const amount      = parseFloat(amountInput.value);

  let valid = true;

  if (!desc) {
    triggerError(descInput, 'Please enter a description.');
    valid = false;
  }

  if (!amountInput.value || isNaN(amount) || amount <= 0) {
    if (valid) triggerError(amountInput, 'Please enter a valid amount greater than 0.');
    else triggerError(amountInput);
    valid = false;
  }

  if (!valid) return;

  const expense = {
    id:     Date.now(),
    desc:   desc,
    amount: amount,
    time:   new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  expenses.unshift(expense);
  saveToStorage();
  renderAll();

  descInput.value   = '';
  amountInput.value = '';
  descInput.focus();

  showToast(`"${expense.desc}" added ✓`, 'success');
}

function deleteExpense(id) {
  const item = document.querySelector(`[data-id="${id}"]`);
  if (item) {
    item.classList.add('removing');
    setTimeout(() => {
      expenses = expenses.filter(e => e.id !== id);
      saveToStorage();
      renderAll();
      showToast('Expense removed', 'warn');
    }, 280);
  }
}

function clearAll() {
  if (expenses.length === 0) return;
  if (!window.confirm('Delete all expenses? This cannot be undone.')) return;
  expenses = [];
  saveToStorage();
  renderAll();
  showToast('All expenses cleared', 'warn');
}

function renderAll() {
  renderList();
  renderTotal();
}

function renderList() {
  const list     = document.getElementById('expenseList');
  const empty    = document.getElementById('emptyState');
  const clearBtn = document.getElementById('clearAllBtn');

  list.querySelectorAll('.expense-item').forEach(i => i.remove());

  if (expenses.length === 0) {
    empty.style.display = '';
    clearBtn.style.display = 'none';
    return;
  }

  empty.style.display = 'none';
  clearBtn.style.display = '';

  expenses.forEach((exp, index) => {
    const li = document.createElement('li');
    li.className = 'expense-item';
    li.setAttribute('data-id', exp.id);
    li.style.animationDelay = `${index * 0.04}s`;
    li.innerHTML = `
      <div class="item-left">
        <div class="item-dot"></div>
        <div>
          <div class="item-desc" title="${escapeHtml(exp.desc)}">${escapeHtml(exp.desc)}</div>
          <div class="item-time">${exp.time}</div>
        </div>
      </div>
      <div class="item-right">
        <span class="item-amount">₹${formatAmount(exp.amount)}</span>
        <button class="btn-delete" onclick="deleteExpense(${exp.id})" title="Delete" aria-label="Delete ${escapeHtml(exp.desc)}">✕</button>
      </div>
    `;
    list.appendChild(li);
  });
}

function renderTotal() {
  const total   = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalEl = document.getElementById('totalAmount');
  const countEl = document.getElementById('expenseCount');

  totalEl.textContent = `₹${formatAmount(total)}`;
  countEl.textContent = expenses.length === 0
    ? '0 expenses logged'
    : `${expenses.length} expense${expenses.length > 1 ? 's' : ''} logged`;

  totalEl.classList.remove('bump');
  void totalEl.offsetWidth;
  totalEl.classList.add('bump');
  setTimeout(() => totalEl.classList.remove('bump'), 300);
}

function saveToStorage() {
  try {
    localStorage.setItem('smartExpenses', JSON.stringify(expenses));
  } catch (e) {
    showToast('Could not save data locally.', 'error');
  }
}

function loadFromStorage() {
  try {
    const data = localStorage.getItem('smartExpenses');
    if (data) expenses = JSON.parse(data);
  } catch (e) {
    expenses = [];
    showToast('Could not load saved data.', 'error');
  }
}

function formatAmount(num) {
  return num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

function triggerError(input, message) {
  input.classList.remove('error');
  void input.offsetWidth;
  input.classList.add('error');
  input.addEventListener('focus', () => input.classList.remove('error'), { once: true });
  if (message) showToast(message, 'error');
}

let toastTimer = null;

function showToast(message, type = '') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `toast ${type}`;
  void toast.offsetWidth;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}