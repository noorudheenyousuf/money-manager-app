// ========================================================
// CashFlow - Core Application Controller (3-Tab Architecture)
// ========================================================

const CATEGORIES = {
  income: [
    { name: 'Salary', icon: '💼' },
    { name: 'Freelance', icon: '💻' },
    { name: 'Business', icon: '🏢' },
    { name: 'Investment', icon: '📈' },
    { name: 'Rental', icon: '🏠' },
    { name: 'Hadya', icon: '✨' },
    { name: 'Others', icon: '➕' }
  ],
  expense: [
    { name: 'Transport', icon: '🛺' },
    { name: 'Food', icon: '🍔' },
    { name: 'Groceries', icon: '🛒' },
    { name: 'Rent', icon: '🏠' },
    { name: 'Bill', icon: '💡' },
    { name: 'Shopping', icon: '🛍️' },
    { name: 'Health', icon: '💊' },
    { name: 'Trip', icon: '✈️' },
    { name: 'Others', icon: '📦' }
  ]
};

const CATEGORY_PHOTO_PRESETS = [
  { id: 'general', label: 'General', src: '/images/categories/general.svg' },
  { id: 'fuel', label: 'Fuel', src: '/images/categories/fuel.svg' },
  { id: 'coffee', label: 'Coffee', src: '/images/categories/coffee.svg' },
  { id: 'gym', label: 'Fitness', src: '/images/categories/gym.svg' },
  { id: 'movies', label: 'Movies', src: '/images/categories/movies.svg' },
  { id: 'education', label: 'Study', src: '/images/categories/education.svg' },
  { id: 'fashion', label: 'Clothes', src: '/images/categories/fashion.svg' },
  { id: 'salon', label: 'Salon', src: '/images/categories/salon.svg' },
  { id: 'gadgets', label: 'Gadgets', src: '/images/categories/gadgets.svg' },
  { id: 'wifi', label: 'Mobile/WiFi', src: '/images/categories/wifi.svg' },
  { id: 'pets', label: 'Pets', src: '/images/categories/pets.svg' },
  { id: 'gift', label: 'Gifts', src: '/images/categories/gift.svg' },
  { id: 'snacks', label: 'Snacks', src: '/images/categories/snacks.svg' },
  { id: 'home', label: 'Home', src: '/images/categories/home.svg' },
  { id: 'vehicle', label: 'Service', src: '/images/categories/vehicle.svg' },
  { id: 'sports', label: 'Sports', src: '/images/categories/sports.svg' },
  { id: 'kids', label: 'Kids', src: '/images/categories/kids.svg' },
  { id: 'laundry', label: 'Laundry', src: '/images/categories/laundry.svg' },
  { id: 'ott', label: 'OTT/Subs', src: '/images/categories/ott.svg' },
  { id: 'savings', label: 'Savings', src: '/images/categories/savings.svg' },
  { id: 'clinic', label: 'Clinic', src: '/images/categories/clinic.svg' }
];

// Global App State
const state = {
  currentMonth: getCurrentMonthStr(),
  availableMonths: [],
  transactions: [],
  summary: null,
  customCategories: [],
  budgets: {},
  ledgerSummary: { vaultTotal: 0, totalToReceive: 0, totalToPay: 0 },
  vaultEntries: [],
  vaultByLabel: {},
  vaultTotalSaved: 0,
  vaultLabelFilter: 'all',
  vaultModalType: 'add',
  debtEntries: [],
  debtTotalToReceive: 0,
  debtTotalToPay: 0,
  debtFilter: 'all',
  debtModalType: 'lent',
  activeLedgerTab: 'vault', // 'vault' | 'debts'
  activeTab: 'balance', // 'balance' | 'spending' | 'budgets' | 'summary' | 'ledgers'
  filterCategory: 'all',
  searchQuery: '',
  modalType: 'expense',
  categoryModalType: 'expense',
  returnToTxModalAfterCatCreate: false,
  editingTxId: null,
  pendingDeleteId: null,
  pendingDeleteKind: 'tx', // 'tx' | 'vault' | 'debt'
  balanceMode: localStorage.getItem('cashflow_balance_mode') || 'month' // 'month' | 'total'
};

// ========================================================
// UTILITIES & HELPERS
// ========================================================

function getCurrentMonthStr() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${d.getFullYear()}-${m}`;
}

function formatRupees(amount) {
  const num = Number(amount) || 0;
  return '₹' + num.toLocaleString('en-IN');
}

function getMonthYearFormatted(myStr, format = 'long') {
  const [y, m] = (myStr || state.currentMonth).split('-');
  const d = new Date(parseInt(y), parseInt(m) - 1, 1);
  if (format === 'short') {
    const monthShort = d.toLocaleDateString('en-IN', { month: 'short' });
    const yearShort = String(d.getFullYear()).slice(-2);
    return `${monthShort} ${yearShort}`;
  }
  return d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

function getCategories(type = 'expense') {
  const defaults = (CATEGORIES[type] || CATEGORIES.expense).map(c => ({
    ...c,
    iconType: 'emoji',
    isCustom: false
  }));
  const seen = new Set(defaults.map(c => c.name.toLowerCase()));
  const customs = (state.customCategories || [])
    .filter(c => c.type === type && !seen.has((c.name || '').toLowerCase()))
    .map(c => ({
      _id: c._id,
      name: c.name,
      icon: c.icon,
      iconType: c.iconType || (String(c.icon || '').startsWith('/') ? 'image' : 'emoji'),
      isCustom: true
    }));
  return [...defaults, ...customs];
}

function getCategoryBudget(categoryName) {
  if (!categoryName || !state.budgets) return 0;
  if (state.budgets[categoryName] !== undefined) return Number(state.budgets[categoryName]) || 0;
  const lower = categoryName.toLowerCase();
  for (const [k, v] of Object.entries(state.budgets)) {
    if (k.toLowerCase() === lower) return Number(v) || 0;
  }
  return 0;
}

function getCategoryIcon(type, categoryName) {
  const list = getCategories(type);
  const lower = (categoryName || '').toLowerCase();
  const match = list.find(c => c.name.toLowerCase() === lower);
  if (match) {
    if (match.iconType === 'image' || String(match.icon || '').startsWith('/images/')) {
      return `<img src="${escapeHtml(match.icon)}" alt="${escapeHtml(match.name)}" class="category-photo-img" loading="lazy">`;
    }
    return match.icon;
  }
  if (lower.includes('transport')) return '🛺';
  if (lower.includes('food')) return '🍔';
  if (lower.includes('grocer')) return '🛒';
  if (lower.includes('rent') || lower.includes('housing')) return '🏠';
  if (lower.includes('bill') || lower.includes('utilit')) return '💡';
  if (lower.includes('shop')) return '🛍️';
  if (lower.includes('health') || lower.includes('medical')) return '💊';
  if (lower.includes('trip') || lower.includes('travel') || lower.includes('fun') || lower.includes('entertainment')) return '✈️';
  if (lower.includes('salary')) return '💼';
  if (lower.includes('hadya') || lower.includes('gift')) return '✨';
  return type === 'income' ? '💰' : '📦';
}

function normalizeLegacyCategory(type, categoryName) {
  if (!categoryName) return null;
  const list = getCategories(type);
  const exact = list.find(c => c.name.toLowerCase() === categoryName.toLowerCase());
  if (exact) return exact.name;
  const lower = categoryName.toLowerCase();
  if (type === 'expense') {
    if (lower.includes('food')) return 'Food';
    if (lower.includes('rent') || lower.includes('housing')) return 'Rent';
    if (lower.includes('bill') || lower.includes('utilit')) return 'Bill';
    if (lower.includes('health') || lower.includes('medical')) return 'Health';
    if (lower.includes('trip') || lower.includes('travel') || lower.includes('fun') || lower.includes('entertainment')) return 'Trip';
    if (lower.includes('other') || lower.includes('something')) return 'Others';
  } else {
    if (lower.includes('hadya') || lower.includes('gift')) return 'Hadya';
    if (lower.includes('other')) return 'Others';
  }
  return list[0].name;
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span>${type === 'success' ? '✅' : 'ℹ️'}</span>
    <span>${message}</span>
  `;

  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-10px)';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}
window.showToast = showToast;

// ========================================================
// DATA REFRESH & API CALLS (Instant Cache-First + Single Fast Request)
// ========================================================

let latestRefreshId = 0;

function setSyncingState(isSyncing) {
  const pill = document.getElementById('sync-status-pill');
  if (pill) {
    pill.classList.toggle('hidden', !isSyncing);
  }
}

function hydrateFromCache(month) {
  let hasCache = false;
  try {
    const cachedSummary = localStorage.getItem(`cashflow_summary_${month}`) || localStorage.getItem(`dhandost_summary_${month}`);
    const cachedTxs = localStorage.getItem(`cashflow_txs_${month}`) || localStorage.getItem(`dhandost_txs_${month}`);
    if (cachedSummary) {
      state.summary = JSON.parse(cachedSummary);
      if (state.summary && state.summary.availableMonths) {
        state.availableMonths = state.summary.availableMonths;
      }
      hasCache = true;
    } else {
      state.summary = null;
    }
    if (cachedTxs) {
      state.transactions = JSON.parse(cachedTxs);
      hasCache = true;
    } else {
      state.transactions = [];
    }
    const cachedCats = localStorage.getItem('cashflow_categories');
    if (cachedCats) {
      state.customCategories = JSON.parse(cachedCats);
    }
    const cachedBudgets = localStorage.getItem('cashflow_budgets');
    if (cachedBudgets) {
      state.budgets = JSON.parse(cachedBudgets);
    }
    const cachedLedgerSummary = localStorage.getItem('cashflow_ledger_summary');
    if (cachedLedgerSummary) {
      state.ledgerSummary = JSON.parse(cachedLedgerSummary);
    }
  } catch (_) {}
  return hasCache;
}

function renderAllViews() {
  renderHeader();
  renderBalanceView();
  renderSpendingView();
  renderBudgetsView();
  renderSummaryView();
  renderHomeLedgerCards();

  const incomeModal = document.getElementById('income-entries-modal');
  if (incomeModal && !incomeModal.classList.contains('hidden')) {
    renderIncomeModalList();
    const sum = state.summary || { totalIncome: 0 };
    const totalVal = document.getElementById('income-modal-total-val');
    if (totalVal) totalVal.textContent = formatRupees(sum.totalIncome);
  }
}

async function refreshAllData() {
  const reqId = ++latestRefreshId;
  const targetMonth = state.currentMonth;

  // 1. Instant 0ms render from localStorage cache (eliminates blank ₹0 wait on Render cold starts)
  hydrateFromCache(targetMonth);
  renderAllViews();

  // 2. Fetch live data in background with a single combined request
  setSyncingState(true);
  try {
    const res = await fetch(`/api/dashboard?month=${targetMonth}`);
    if (!res.ok) throw new Error('Dashboard endpoint unavailable');
    const payload = await res.json();

    // Ignore stale response if user switched months while waiting
    if (reqId !== latestRefreshId) return;

    if (payload.success && payload.data) {
      state.summary = payload.data.summary;
      state.transactions = payload.data.transactions || [];
      if (Array.isArray(payload.data.categories)) {
        state.customCategories = payload.data.categories;
        localStorage.setItem('cashflow_categories', JSON.stringify(state.customCategories));
      }
      if (payload.data.budgets && typeof payload.data.budgets === 'object') {
        state.budgets = payload.data.budgets;
        localStorage.setItem('cashflow_budgets', JSON.stringify(state.budgets));
      }
      if (payload.data.ledgerSummary) {
        state.ledgerSummary = payload.data.ledgerSummary;
        localStorage.setItem('cashflow_ledger_summary', JSON.stringify(state.ledgerSummary));
      }
      if (state.summary && state.summary.availableMonths) {
        state.availableMonths = state.summary.availableMonths;
      }
      localStorage.setItem(`cashflow_summary_${targetMonth}`, JSON.stringify(state.summary));
      localStorage.setItem(`cashflow_txs_${targetMonth}`, JSON.stringify(state.transactions));
      renderAllViews();
    }
  } catch (_) {
    // Fallback to legacy dual endpoints if needed
    try {
      await Promise.all([fetchSummary(), fetchTransactions()]);
      if (reqId === latestRefreshId) {
        renderAllViews();
      }
    } catch (__) {}
  } finally {
    if (reqId === latestRefreshId) {
      setSyncingState(false);
    }
  }
}
window.refreshAllData = refreshAllData;

async function fetchSummary() {
  try {
    const res = await fetch(`/api/summary?month=${state.currentMonth}`);
    const data = await res.json();
    if (data.success) {
      state.summary = data.data;
      if (data.data.availableMonths) {
        state.availableMonths = data.data.availableMonths;
      }
      localStorage.setItem(`cashflow_summary_${state.currentMonth}`, JSON.stringify(state.summary));
    }
  } catch (err) {
    const cached = localStorage.getItem(`cashflow_summary_${state.currentMonth}`) || localStorage.getItem(`dhandost_summary_${state.currentMonth}`);
    if (cached) state.summary = JSON.parse(cached);
  }
}

async function fetchTransactions() {
  try {
    let url = `/api/transactions?month=${state.currentMonth}`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.success) {
      state.transactions = data.data;
      localStorage.setItem(`cashflow_txs_${state.currentMonth}`, JSON.stringify(state.transactions));
    }
  } catch (err) {
    const cached = localStorage.getItem(`cashflow_txs_${state.currentMonth}`) || localStorage.getItem(`dhandost_txs_${state.currentMonth}`);
    if (cached) state.transactions = JSON.parse(cached);
  }
}

// ========================================================
// 1. RENDER HEADER
// ========================================================

function renderHeader() {
  const monthShort = getMonthYearFormatted(state.currentMonth, 'short');

  // Month Navigator Pill `< Oct 26 >`
  document.getElementById('current-month-display').textContent = monthShort;

  // Month dropdown options
  const select = document.getElementById('month-picker-select');
  if (select) {
    if (!state.availableMonths.includes(state.currentMonth)) {
      state.availableMonths.unshift(state.currentMonth);
    }
    select.innerHTML = state.availableMonths.map(my => {
      const label = getMonthYearFormatted(my, 'long');
      return `<option value="${my}" ${my === state.currentMonth ? 'selected' : ''}>${label}</option>`;
    }).join('');
  }
}

// ========================================================
// 2. RENDER TAB 1: BALANCE (Photo 1 Reference)
// ========================================================

function renderBalanceView() {
  const sum = state.summary || {
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    previousBalance: 0,
    cumulativeBalance: 0,
    allTimeBalance: 0,
    spentPercentage: 0,
    safeDailyAllowance: 0,
    daysLeft: 0,
    isCurrentMonth: true
  };

  const monthLong = getMonthYearFormatted(state.currentMonth, 'long');
  const isTotal = state.balanceMode === 'total';

  const totalInHand = sum.cumulativeBalance !== undefined 
    ? sum.cumulativeBalance 
    : (sum.balance + (sum.previousBalance || 0));
  const displayBalance = isTotal ? totalInHand : sum.balance;

  // Focused Big Window ("MONEY LEFT" or "TOTAL BALANCE")
  const heroCardTag = document.getElementById('hero-card-tag');
  if (heroCardTag) {
    heroCardTag.textContent = isTotal ? 'TOTAL BALANCE (IN HAND)' : 'MONEY LEFT';
  }

  const heroBalanceEl = document.getElementById('hero-balance-val');
  heroBalanceEl.textContent = formatRupees(displayBalance);
  if (displayBalance < 0) {
    heroBalanceEl.classList.add('text-danger');
  } else {
    heroBalanceEl.classList.remove('text-danger');
  }

  document.getElementById('hero-month-sub').textContent = isTotal 
    ? 'Total in hand' 
    : monthLong;

  // Update Toggle Button label & active state
  const toggleBtn = document.getElementById('toggle-balance-mode-btn');
  const toggleLabel = document.getElementById('balance-mode-label');
  if (toggleBtn && toggleLabel) {
    if (isTotal) {
      toggleLabel.textContent = 'Month Balance';
      toggleBtn.classList.add('active-total');
      toggleBtn.title = 'Switch back to this month\'s balance';
    } else {
      toggleLabel.textContent = 'Total Balance';
      toggleBtn.classList.remove('active-total');
      toggleBtn.title = 'Switch to total money in hand across all months';
    }
  }

  // Carryover Note Footnote
  const carryoverNote = document.getElementById('hero-carryover-note');
  const carryoverText = document.getElementById('hero-carryover-text');
  const prevBal = sum.previousBalance || 0;
  if (carryoverNote && carryoverText) {
    if (isTotal) {
      carryoverNote.classList.remove('hidden');
      if (prevBal !== 0) {
        carryoverText.innerHTML = `Includes <strong>${formatRupees(prevBal)}</strong> saved from previous months + <strong>${formatRupees(sum.balance)}</strong> this month`;
      } else {
        carryoverText.innerHTML = `All previous months' balance included (${formatRupees(displayBalance)} total in hand)`;
      }
    } else {
      carryoverNote.classList.add('hidden');
    }
  }

  // Progress Bar
  const spentPct = sum.totalIncome > 0 ? Math.min(sum.spentPercentage, 100) : 0;
  document.getElementById('hero-progress-fill').style.width = `${spentPct}%`;
  document.getElementById('hero-spent-summary-text').textContent = 
    `${formatRupees(sum.totalExpense)} spent of ${formatRupees(sum.totalIncome)} income · ${spentPct}%`;

  // Dual Stat Cards (Income In / Spent Out)
  document.getElementById('hero-income-val').textContent = formatRupees(sum.totalIncome);
  document.getElementById('hero-expense-val').textContent = formatRupees(sum.totalExpense);

  // Daily Allowance Footnote
  const allowanceNote = document.getElementById('hero-daily-allowance-note');
  if (sum.isCurrentMonth && sum.daysLeft > 0) {
    allowanceNote.style.display = 'block';
    document.getElementById('hero-daily-allowance-val').textContent = formatRupees(sum.safeDailyAllowance);
    document.getElementById('hero-days-left-val').textContent = sum.daysLeft;
  } else {
    allowanceNote.style.display = 'none';
  }

  // Welcome Income Prompt Banner
  const banner = document.getElementById('first-income-banner');
  if (sum.totalIncome === 0) {
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }

  // Recent Activity List (Top 3)
  renderRecentActivityList();

  // Where it went preview
  renderWhereItWentPreview(sum);
}

// Toggle between Month Balance and Total Balance
function toggleBalanceMode(event) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }

  state.balanceMode = state.balanceMode === 'month' ? 'total' : 'month';
  localStorage.setItem('cashflow_balance_mode', state.balanceMode);

  renderHeader();
  renderBalanceView();

  const isTotal = state.balanceMode === 'total';
  if (window.showToast) {
    window.showToast(isTotal ? 'Switched to Total Balance in Hand' : 'Switched to This Month\'s Balance', 'info');
  }
}
window.toggleBalanceMode = toggleBalanceMode;

function renderRecentActivityList() {
  const container = document.getElementById('recent-activity-list');
  if (!container) return;

  if (!state.transactions || state.transactions.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 18px 0; color: var(--text-dim); font-size: 0.85rem;">
        No activity yet for this month. Tap <b>+ Add expense</b> or <b>+ Add income</b> above.
      </div>
    `;
    return;
  }

  const topRecent = state.transactions.slice(0, 3);
  container.innerHTML = topRecent.map(t => {
    const isIncome = t.type === 'income';
    const icon = getCategoryIcon(t.type, t.category);
    const title = t.notes || t.category;
    const sub = t.notes ? `${t.category} · ${formatDateDisplay(t.date)}` : formatDateDisplay(t.date);
    const amountStr = `${isIncome ? '+' : '-'}${formatRupees(t.amount)}`;

    if (isIncome) {
      // Income entry on Overview page: Clean display without edit/delete buttons, tapping opens Income/Salary Entries
      return `
        <div class="activity-item tx-row-item" onclick="openIncomeEntriesModal()" style="cursor: pointer;" title="Tap to view & edit income/salary entries">
          <div class="activity-item-left">
            <div class="activity-icon-bubble">${icon}</div>
            <div class="activity-item-info">
              <span class="activity-item-title">${escapeHtml(title)}</span>
              <span class="activity-item-sub">${escapeHtml(sub)}</span>
            </div>
          </div>
          <div class="tx-row-right">
            <span class="activity-item-amount income">${amountStr}</span>
          </div>
        </div>
      `;
    }

    // Expense / Spent entry on Overview page: has edit and delete buttons
    return `
      <div class="activity-item tx-row-item">
        <div class="activity-item-left" onclick="openEditModal('${t._id}')" style="cursor: pointer;" title="Tap to edit">
          <div class="activity-icon-bubble">${icon}</div>
          <div class="activity-item-info">
            <span class="activity-item-title">${escapeHtml(title)}</span>
            <span class="activity-item-sub">${escapeHtml(sub)}</span>
          </div>
        </div>
        <div class="tx-row-right">
          <span class="activity-item-amount expense">${amountStr}</span>
          <div class="tx-action-group">
            <button class="tx-action-btn tx-edit-btn" onclick="openEditModal('${t._id}')" title="Edit spent entry">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="tx-action-btn tx-trash-btn" onclick="confirmDeleteTx('${t._id}')" title="Delete spent entry">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderWhereItWentPreview(sum) {
  const container = document.getElementById('where-it-went-preview');
  if (!container) return;

  const expenses = sum.categoryTotals?.expense || {};
  const entries = Object.entries(expenses).sort((a, b) => b[1] - a[1]).slice(0, 2);

  if (entries.length === 0) {
    container.innerHTML = `
      <div style="color: var(--text-dim); font-size: 0.82rem; padding: 4px 0;">
        No spendings recorded yet.
      </div>
    `;
    return;
  }

  container.innerHTML = entries.map(([cat, amt]) => {
    const icon = getCategoryIcon('expense', cat);
    return `
      <div class="activity-item">
        <div class="activity-item-left">
          <div class="activity-icon-bubble">${icon}</div>
          <div class="activity-item-info">
            <span class="activity-item-title">${escapeHtml(cat)}</span>
          </div>
        </div>
        <span class="activity-item-amount expense">${formatRupees(amt)}</span>
      </div>
    `;
  }).join('');
}

// ========================================================
// 3. RENDER TAB 2: SPENDING (Photo 2 Reference)
// ========================================================

function renderSpendingView() {
  const sum = state.summary || { totalExpense: 0 };
  const monthLong = getMonthYearFormatted(state.currentMonth, 'long').toUpperCase();

  // Big Window: Total Spent
  document.getElementById('spending-header-tag').textContent = `TOTAL SPENT · ${monthLong}`;
  document.getElementById('spending-total-val').textContent = formatRupees(sum.totalExpense);

  const expenseTxList = state.transactions.filter(t => t.type === 'expense');
  document.getElementById('spending-entries-count').textContent = `${expenseTxList.length} entries`;

  // Render Filter Chips
  renderSpendingCategoryChips(expenseTxList);

  // Render Grouped Transactions by Date
  renderGroupedSpendingList(expenseTxList);
}

function renderSpendingCategoryChips(expenseList) {
  const container = document.getElementById('spending-category-chips');
  if (!container) return;

  const cats = new Set();
  expenseList.forEach(t => cats.add(t.category));

  let html = `
    <button class="chip-pill ${state.filterCategory === 'all' ? 'active' : ''}" 
            onclick="setTxCategoryFilter('all')">
      All
    </button>
  `;

  cats.forEach(cat => {
    const icon = getCategoryIcon('expense', cat);
    const isActive = state.filterCategory === cat;
    html += `
      <button class="chip-pill ${isActive ? 'active' : ''}" 
              onclick="setTxCategoryFilter('${escapeHtml(cat)}')">
        ${icon} ${escapeHtml(cat)}
      </button>
    `;
  });

  container.innerHTML = html;
}

function setTxCategoryFilter(cat) {
  state.filterCategory = cat;
  renderSpendingView();
}

function renderGroupedSpendingList(expenseList) {
  const container = document.getElementById('spending-grouped-list');
  if (!container) return;

  // Apply Search & Category Filters
  let filtered = expenseList;
  if (state.filterCategory !== 'all') {
    filtered = filtered.filter(t => t.category.toLowerCase() === state.filterCategory.toLowerCase());
  }

  if (state.searchQuery.trim()) {
    const q = state.searchQuery.trim().toLowerCase();
    filtered = filtered.filter(t => 
      (t.notes || '').toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q) ||
      String(t.amount).includes(q)
    );
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 40px 20px; color: var(--text-dim); font-size: 0.88rem;">
        No spending entries found for this criteria.
      </div>
    `;
    return;
  }

  // Group by Date Heading (e.g. TODAY, YESTERDAY, 12 OCT 2026)
  const groups = {};
  filtered.forEach(t => {
    const groupKey = getDateGroupTitle(t.date);
    if (!groups[groupKey]) {
      groups[groupKey] = { title: groupKey, items: [], total: 0 };
    }
    groups[groupKey].items.push(t);
    groups[groupKey].total += t.amount;
  });

  let html = '';
  Object.values(groups).forEach(g => {
    html += `
      <div class="date-group-card">
        <div class="date-group-header">
          <span class="date-group-title">${g.title}</span>
          <span class="date-group-total">${formatRupees(g.total)}</span>
        </div>
        <div class="date-group-items">
    `;

    g.items.forEach(t => {
      const icon = getCategoryIcon('expense', t.category);
      const title = t.notes || t.category;
      const sub = t.category;

      html += `
        <div class="tx-row-item">
          <div class="activity-item-left" onclick="openEditModal('${t._id}')" style="cursor: pointer;" title="Tap to edit">
            <div class="activity-icon-bubble">${icon}</div>
            <div class="activity-item-info">
              <span class="activity-item-title">${escapeHtml(title)}</span>
              <span class="activity-item-sub">${escapeHtml(sub)}</span>
            </div>
          </div>
          <div class="tx-row-right">
            <span class="activity-item-amount expense">-${formatRupees(t.amount)}</span>
            <div class="tx-action-group">
              <button class="tx-action-btn tx-edit-btn" onclick="openEditModal('${t._id}')" title="Edit spent entry">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </button>
              <button class="tx-action-btn tx-trash-btn" onclick="confirmDeleteTx('${t._id}')" title="Delete spent entry">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              </button>
            </div>
          </div>
        </div>
      `;
    });

    html += `
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

function getDateGroupTitle(dateStr) {
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return 'TODAY';
  if (d.toDateString() === yesterday.toDateString()) return 'YESTERDAY';

  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).toUpperCase();
}

function formatDateDisplay(dateStr) {
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

// ========================================================
// 4. RENDER TAB 3: SUMMARY (Photo 3 Reference)
// ========================================================

function renderSummaryView() {
  const sum = state.summary || {
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    categoryTotals: { income: {}, expense: {} }
  };

  const monthLong = getMonthYearFormatted(state.currentMonth, 'long').toUpperCase();

  // Big Window: Month Total
  document.getElementById('summary-header-tag').textContent = `MONTH TOTAL · ${monthLong}`;
  document.getElementById('summary-balance-val').innerHTML = 
    `${formatRupees(sum.balance)} <span class="amount-sub-badge">LEFT</span>`;

  // Carryover & Total in hand
  const summaryCarryoverEl = document.getElementById('summary-carryover-stat');
  const summaryTotalInHandEl = document.getElementById('summary-total-in-hand-val');
  const summaryPrevCarryoverEl = document.getElementById('summary-prev-carryover-val');
  const prevBal = sum.previousBalance || 0;
  const totalInHand = sum.cumulativeBalance !== undefined ? sum.cumulativeBalance : (sum.balance + prevBal);

  if (summaryCarryoverEl && summaryTotalInHandEl && summaryPrevCarryoverEl) {
    if (prevBal !== 0) {
      summaryCarryoverEl.classList.remove('hidden');
      summaryTotalInHandEl.textContent = formatRupees(totalInHand);
      summaryPrevCarryoverEl.textContent = formatRupees(prevBal);
    } else {
      summaryCarryoverEl.classList.add('hidden');
    }
  }

  document.getElementById('summary-came-in-val').textContent = formatRupees(sum.totalIncome);
  document.getElementById('summary-went-out-val').textContent = formatRupees(sum.totalExpense);

  // Render White "Where the money went" Pie Chart Card
  renderPieChartCard(sum);

  // Render Detailed Category Breakdown List
  renderCategoryBreakdownList(sum);

  // Render Income This Month List
  renderIncomeBreakdownList(sum);
}

function renderPieChartCard(sum) {
  const expenses = sum.categoryTotals?.expense || {};
  const entries = Object.entries(expenses).sort((a, b) => b[1] - a[1]);

  const monthLong = getMonthYearFormatted(state.currentMonth, 'long');
  const totalExp = sum.totalExpense || 0;

  document.getElementById('chart-white-subtitle').textContent = 
    `${monthLong} · ${formatRupees(totalExp)} across ${entries.length} categories`;

  const pieContainer = document.getElementById('pie-chart-container');
  const legendContainer = document.getElementById('pie-chart-legend');

  if (entries.length === 0 || totalExp === 0) {
    pieContainer.innerHTML = `
      <svg width="120" height="120" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="40" fill="none" stroke="#e5e7eb" stroke-width="20" />
      </svg>
    `;
    legendContainer.innerHTML = '<span style="color: #6b7280; font-size: 0.8rem;">No expenses recorded</span>';
    return;
  }

  // Slice Colors (Matching Screenshot 3: Blue, Green, Yellow/Orange, Purple, Pink)
  const sliceColors = ['#2563eb', '#16a34a', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

  // Generate SVG Pie/Donut Chart
  let cumulativeAngle = 0;
  let svgPaths = '';
  let legendHtml = '';

  entries.forEach(([cat, amt], idx) => {
    const fraction = amt / totalExp;
    const angle = fraction * 360;
    const color = sliceColors[idx % sliceColors.length];
    const pct = Math.round(fraction * 100);

    // Calculate arc coordinates on 100x100 SVG
    const startAngle = cumulativeAngle;
    const endAngle = cumulativeAngle + angle;
    cumulativeAngle += angle;

    const startX = 50 + 40 * Math.cos(Math.PI * (startAngle - 90) / 180);
    const startY = 50 + 40 * Math.sin(Math.PI * (startAngle - 90) / 180);
    const endX = 50 + 40 * Math.cos(Math.PI * (endAngle - 90) / 180);
    const endY = 50 + 40 * Math.sin(Math.PI * (endAngle - 90) / 180);
    const largeArc = angle > 180 ? 1 : 0;

    if (entries.length === 1) {
      svgPaths = `<circle cx="50" cy="50" r="40" fill="${color}" />`;
    } else {
      svgPaths += `
        <path d="M 50 50 L ${startX} ${startY} A 40 40 0 ${largeArc} 1 ${endX} ${endY} Z" fill="${color}" />
      `;
    }

    legendHtml += `
      <div class="legend-row">
        <div class="legend-color-dot" style="background: ${color};"></div>
        <span>${escapeHtml(cat)} · ${pct}%</span>
      </div>
    `;
  });

  pieContainer.innerHTML = `
    <svg width="120" height="120" viewBox="0 0 100 100">
      ${svgPaths}
      <circle cx="50" cy="50" r="14" fill="#ffffff" />
    </svg>
  `;

  legendContainer.innerHTML = legendHtml;
}

function renderCategoryBreakdownList(sum) {
  const container = document.getElementById('summary-category-breakdown-list');
  if (!container) return;

  const expenses = sum.categoryTotals?.expense || {};
  const entries = Object.entries(expenses).sort((a, b) => b[1] - a[1]);

  if (entries.length === 0) {
    container.innerHTML = '<span style="color: var(--text-dim); font-size: 0.85rem;">No expenses recorded</span>';
    return;
  }

  const totalExp = sum.totalExpense || 1;
  const barColors = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899'];

  container.innerHTML = entries.map(([cat, amt], idx) => {
    const icon = getCategoryIcon('expense', cat);
    const pct = Math.round((amt / totalExp) * 100);
    const count = state.transactions.filter(t => t.type === 'expense' && t.category === cat).length;
    const color = barColors[idx % barColors.length];
    const catBudget = getCategoryBudget(cat);
    const budgetSub = catBudget > 0 ? ` · Budget ${formatRupees(catBudget)}` : '';

    return `
      <div class="cat-row">
        <div class="cat-row-top">
          <div class="cat-row-left">
            <span style="font-size: 1.1rem; display: inline-flex; align-items: center;">${icon}</span>
            <div>
              <span class="cat-row-name">${escapeHtml(cat)}</span>
              <span class="cat-row-entries">${count} ${count === 1 ? 'entry' : 'entries'}${budgetSub}</span>
            </div>
          </div>
          <div class="cat-row-right">
            <span class="cat-row-amount">${formatRupees(amt)}</span>
            <span class="cat-row-pct">${pct}%</span>
          </div>
        </div>
        <div class="cat-progress-track">
          <div class="cat-progress-bar" style="width: ${pct}%; background: ${color};"></div>
        </div>
      </div>
    `;
  }).join('');
}

function renderIncomeBreakdownList(sum) {
  const container = document.getElementById('summary-income-breakdown-list');
  if (!container) return;

  const incomeTxList = state.transactions.filter(t => t.type === 'income');

  if (incomeTxList.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 16px 0; color: var(--text-dim); font-size: 0.85rem;">
        No income recorded for this month.
        <div style="margin-top: 8px;">
          <button class="btn btn-sm btn-primary" onclick="openAddModal('income')">+ Add Income</button>
        </div>
      </div>
    `;
    return;
  }

  container.innerHTML = incomeTxList.map(t => {
    const icon = getCategoryIcon('income', t.category);
    const title = t.notes || t.category;
    const sub = t.notes ? `${t.category} · ${formatDateDisplay(t.date)}` : formatDateDisplay(t.date);

    return `
      <div class="activity-item tx-row-item" onclick="openIncomeEntriesModal()" style="cursor: pointer;" title="Tap to manage income entries">
        <div class="activity-item-left">
          <div class="activity-icon-bubble">${icon}</div>
          <div class="activity-item-info">
            <span class="activity-item-title">${escapeHtml(title)}</span>
            <span class="activity-item-sub">${escapeHtml(sub)}</span>
          </div>
        </div>
        <div class="tx-row-right">
          <span class="activity-item-amount income">+${formatRupees(t.amount)}</span>
        </div>
      </div>
    `;
  }).join('');
}

// ========================================================
// 4B. RENDER TAB 3: BUDGETS & CUSTOM CATEGORIES
// ========================================================

function getExpenseSpentForCategory(categoryName) {
  const expenses = state.summary?.categoryTotals?.expense || {};
  if (expenses[categoryName] !== undefined) return Number(expenses[categoryName]) || 0;
  const lower = (categoryName || '').toLowerCase();
  for (const [k, v] of Object.entries(expenses)) {
    if (k.toLowerCase() === lower) return Number(v) || 0;
  }
  return 0;
}

function renderBudgetsView() {
  const headerTag = document.getElementById('budgets-header-tag');
  const setCountEl = document.getElementById('budgets-set-count');
  const totalValEl = document.getElementById('budgets-total-val');
  const remainingSubEl = document.getElementById('budgets-remaining-sub');
  const progressFillEl = document.getElementById('budgets-progress-fill');
  const spentSummaryEl = document.getElementById('budgets-spent-summary-text');
  const listContainer = document.getElementById('budgets-category-list');
  if (!listContainer) return;

  const monthLong = getMonthYearFormatted(state.currentMonth, 'long').toUpperCase();
  if (headerTag) headerTag.textContent = `MONTHLY BUDGETS · ${monthLong}`;

  const expenseCategories = getCategories('expense');

  let totalBudgeted = 0;
  let totalSpentInBudgeted = 0;
  let budgetedCount = 0;

  const rows = expenseCategories.map(cat => {
    const budget = getCategoryBudget(cat.name);
    const spent = getExpenseSpentForCategory(cat.name);
    const pct = budget > 0 ? Math.round((spent / budget) * 100) : 0;
    if (budget > 0) {
      budgetedCount++;
      totalBudgeted += budget;
      totalSpentInBudgeted += spent;
    }
    return { cat, budget, spent, pct };
  });

  // Sort: budgeted categories first (highest % used first), then unbudgeted
  rows.sort((a, b) => {
    if (a.budget > 0 && b.budget === 0) return -1;
    if (a.budget === 0 && b.budget > 0) return 1;
    if (a.budget > 0 && b.budget > 0) return b.pct - a.pct;
    return b.spent - a.spent;
  });

  if (setCountEl) setCountEl.textContent = `${budgetedCount} set`;
  if (totalValEl) totalValEl.textContent = formatRupees(totalBudgeted);

  const overallRemaining = totalBudgeted - totalSpentInBudgeted;
  const overallPct = totalBudgeted > 0 ? Math.round((totalSpentInBudgeted / totalBudgeted) * 100) : 0;

  if (remainingSubEl) {
    if (totalBudgeted === 0) {
      remainingSubEl.textContent = 'Tap "Set Budget" on any category below';
      remainingSubEl.className = 'hero-balance-sub';
    } else if (overallRemaining >= 0) {
      remainingSubEl.textContent = `${formatRupees(overallRemaining)} left in budgets`;
      remainingSubEl.className = 'hero-balance-sub text-emerald';
    } else {
      remainingSubEl.textContent = `Over budget by ${formatRupees(Math.abs(overallRemaining))}`;
      remainingSubEl.className = 'hero-balance-sub text-danger';
    }
  }

  if (progressFillEl) {
    progressFillEl.style.width = `${Math.min(overallPct, 100)}%`;
    progressFillEl.style.background = overallPct >= 100 ? 'var(--color-rose)' : (overallPct >= 80 ? 'var(--color-amber)' : 'var(--color-emerald)');
  }

  if (spentSummaryEl) {
    spentSummaryEl.textContent = `${formatRupees(totalSpentInBudgeted)} spent of ${formatRupees(totalBudgeted)} budgeted · ${overallPct}%`;
  }

  listContainer.innerHTML = rows.map(({ cat, budget, spent, pct }) => {
    const iconHtml = getCategoryIcon('expense', cat.name);
    const hasBudget = budget > 0;
    const isOver = hasBudget && spent > budget;
    const isWarn = hasBudget && !isOver && pct >= 80;
    const cardStateClass = isOver ? 'over-budget' : (isWarn ? 'warn-budget' : '');
    const barStateClass = isOver ? 'over' : (isWarn ? 'warn' : '');
    const remaining = budget - spent;

    const statusHtml = hasBudget
      ? `
        <div class="budget-progress-track">
          <div class="budget-progress-fill ${barStateClass}" style="width: ${Math.min(pct, 100)}%;"></div>
        </div>
        <div class="budget-status-row">
          <span class="${isOver ? 'budget-status-over' : (isWarn ? 'budget-status-warn' : 'budget-status-safe')}">
            ${isOver
              ? `⚠️ Over by ${formatRupees(Math.abs(remaining))}`
              : (isWarn ? `⚡ ${formatRupees(remaining)} left` : `${formatRupees(remaining)} left`)}
          </span>
          <span style="color: var(--text-dim);">${pct}%</span>
        </div>
      `
      : '';

    const deleteBtnHtml = cat.isCustom
      ? `
        <button type="button" class="tx-action-btn tx-trash-btn" onclick="deleteCustomCategory('${cat._id}', '${escapeHtml(cat.name).replace(/'/g, "\\'")}')" title="Delete custom category">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
        </button>
      `
      : '';

    const safeCatArg = escapeHtml(cat.name).replace(/'/g, "\\'");

    return `
      <div class="budget-cat-card ${cardStateClass}">
        <div class="budget-cat-top">
          <div class="budget-cat-left">
            <div class="activity-icon-bubble">${iconHtml}</div>
            <div class="budget-cat-info">
              <div class="budget-cat-name-row">
                <span class="budget-cat-name">${escapeHtml(cat.name)}</span>
                ${cat.isCustom ? '<span class="custom-cat-badge">Custom</span>' : ''}
              </div>
              <span class="budget-cat-sub">
                ${hasBudget
                  ? `${formatRupees(spent)} / ${formatRupees(budget)}`
                  : (spent > 0 ? `${formatRupees(spent)} spent · No limit` : 'No budget set')}
              </span>
            </div>
          </div>
          <div class="budget-cat-actions">
            <button type="button" class="budget-set-btn ${hasBudget ? 'has-budget' : ''}" onclick="openBudgetModal('${safeCatArg}')">
              ${hasBudget ? 'Edit' : 'Set Budget'}
            </button>
            ${deleteBtnHtml}
          </div>
        </div>
        ${statusHtml}
      </div>
    `;
  }).join('');

  // Render Custom Income Categories card if any exist
  const incomeCard = document.getElementById('custom-income-cats-card');
  const incomeList = document.getElementById('custom-income-cats-list');
  const customIncomeCats = (state.customCategories || []).filter(c => c.type === 'income');
  if (incomeCard && incomeList) {
    if (customIncomeCats.length > 0) {
      incomeCard.classList.remove('hidden');
      incomeList.innerHTML = customIncomeCats.map(c => {
        const safeNameArg = escapeHtml(c.name).replace(/'/g, "\\'");
        return `
          <div class="custom-cat-pill">
            ${getCategoryIcon('income', c.name)}
            <span>${escapeHtml(c.name)}</span>
            <button type="button" class="custom-cat-pill-del" onclick="deleteCustomCategory('${c._id}', '${safeNameArg}')" title="Delete category">✕</button>
          </div>
        `;
      }).join('');
    } else {
      incomeCard.classList.add('hidden');
    }
  }
}

// ========================================================
// SET / EDIT BUDGET MODAL
// ========================================================

function openBudgetModal(categoryName) {
  const modal = document.getElementById('budget-modal');
  if (!modal) return;

  const currentBudget = getCategoryBudget(categoryName);
  const currentSpent = getExpenseSpentForCategory(categoryName);

  document.getElementById('budget-form-category').value = categoryName;
  document.getElementById('budget-modal-title').textContent = `${categoryName} Budget`;
  document.getElementById('budget-modal-icon').innerHTML = getCategoryIcon('expense', categoryName);
  document.getElementById('budget-form-amount').value = currentBudget > 0 ? currentBudget : '';
  document.getElementById('budget-modal-spent-hint').textContent =
    `Spent in ${getMonthYearFormatted(state.currentMonth, 'long')}: ${formatRupees(currentSpent)}`;

  const removeBtn = document.getElementById('budget-remove-btn');
  if (removeBtn) {
    removeBtn.style.display = currentBudget > 0 ? 'inline-flex' : 'none';
  }

  modal.classList.remove('hidden');
  setTimeout(() => document.getElementById('budget-form-amount').focus(), 120);
}
window.openBudgetModal = openBudgetModal;

function closeBudgetModal() {
  const modal = document.getElementById('budget-modal');
  if (modal) modal.classList.add('hidden');
}
window.closeBudgetModal = closeBudgetModal;

async function handleBudgetSubmit(e) {
  e.preventDefault();
  const category = document.getElementById('budget-form-category').value;
  const amount = parseFloat(document.getElementById('budget-form-amount').value);

  if (isNaN(amount) || amount < 0) {
    showToast('Please enter a valid budget amount', 'danger');
    return;
  }

  try {
    const res = await fetch('/api/budgets', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category, amount })
    });
    const data = await res.json();
    if (data.success) {
      if (amount === 0) {
        delete state.budgets[category];
        showToast(`${category} budget removed`, 'success');
      } else {
        state.budgets[category] = amount;
        showToast(`${category} budget set to ${formatRupees(amount)}/month`, 'success');
      }
      localStorage.setItem('cashflow_budgets', JSON.stringify(state.budgets));
      closeBudgetModal();
      renderAllViews();
    } else {
      showToast(data.message || 'Failed to save budget', 'danger');
    }
  } catch (err) {
    showToast('Server connection failed', 'danger');
  }
}
window.handleBudgetSubmit = handleBudgetSubmit;

async function handleRemoveBudget() {
  const category = document.getElementById('budget-form-category').value;
  if (!category) return;
  try {
    const res = await fetch(`/api/budgets/${encodeURIComponent(category)}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      for (const k of Object.keys(state.budgets)) {
        if (k.toLowerCase() === category.toLowerCase()) delete state.budgets[k];
      }
      localStorage.setItem('cashflow_budgets', JSON.stringify(state.budgets));
      showToast(`${category} budget removed`, 'success');
      closeBudgetModal();
      renderAllViews();
    } else {
      showToast(data.message || 'Failed to remove budget', 'danger');
    }
  } catch (err) {
    showToast('Server connection failed', 'danger');
  }
}
window.handleRemoveBudget = handleRemoveBudget;

// ========================================================
// CREATE NEW CATEGORY MODAL (WITH VARIETY PHOTO PICKER)
// ========================================================

function openCategoryModal(type = 'expense', fromTxModal = false) {
  state.categoryModalType = type;
  state.returnToTxModalAfterCatCreate = fromTxModal;

  document.getElementById('cat-form-name').value = '';
  document.getElementById('cat-form-budget').value = '';
  const defaultPhoto = CATEGORY_PHOTO_PRESETS[0].src;
  document.getElementById('cat-form-photo').value = defaultPhoto;

  setCategoryModalType(type);
  renderCategoryPhotoGrid(defaultPhoto);

  document.getElementById('category-modal').classList.remove('hidden');
  setTimeout(() => document.getElementById('cat-form-name').focus(), 120);
}
window.openCategoryModal = openCategoryModal;

function closeCategoryModal() {
  const modal = document.getElementById('category-modal');
  if (modal) modal.classList.add('hidden');
  state.returnToTxModalAfterCatCreate = false;
}
window.closeCategoryModal = closeCategoryModal;

function setCategoryModalType(type) {
  state.categoryModalType = type;
  const btnExp = document.getElementById('cat-tab-expense');
  const btnInc = document.getElementById('cat-tab-income');
  const budgetGroup = document.getElementById('cat-form-budget-group');

  if (type === 'income') {
    btnInc.classList.add('active');
    btnExp.classList.remove('active');
    if (budgetGroup) budgetGroup.style.display = 'none';
  } else {
    btnExp.classList.add('active');
    btnInc.classList.remove('active');
    if (budgetGroup) budgetGroup.style.display = 'block';
  }
}
window.setCategoryModalType = setCategoryModalType;

function renderCategoryPhotoGrid(selectedSrc) {
  const grid = document.getElementById('category-photo-grid');
  if (!grid) return;

  grid.innerHTML = CATEGORY_PHOTO_PRESETS.map(p => `
    <button type="button" class="photo-pick-btn ${p.src === selectedSrc ? 'selected' : ''}"
            data-src="${p.src}"
            onclick="selectCategoryPhoto('${p.src}')">
      <img src="${p.src}" alt="${escapeHtml(p.label)}" loading="lazy">
      <span class="photo-pick-label">${escapeHtml(p.label)}</span>
    </button>
  `).join('');
}

function selectCategoryPhoto(src) {
  const input = document.getElementById('cat-form-photo');
  if (input) input.value = src;
  document.querySelectorAll('#category-photo-grid .photo-pick-btn').forEach(btn => {
    btn.classList.toggle('selected', btn.dataset.src === src);
  });
}
window.selectCategoryPhoto = selectCategoryPhoto;

async function handleCategorySubmit(e) {
  e.preventDefault();
  const name = document.getElementById('cat-form-name').value.trim();
  const icon = document.getElementById('cat-form-photo').value;
  const budgetVal = document.getElementById('cat-form-budget').value;
  const type = state.categoryModalType;

  if (!name) {
    showToast('Please enter a category name', 'danger');
    return;
  }

  // Prevent duplicating built-in categories
  const existing = getCategories(type).find(c => c.name.toLowerCase() === name.toLowerCase());
  if (existing) {
    showToast(`"${name}" already exists`, 'danger');
    return;
  }

  const payload = {
    name,
    type,
    icon,
    iconType: 'image'
  };
  if (type === 'expense' && budgetVal && parseFloat(budgetVal) > 0) {
    payload.budget = parseFloat(budgetVal);
  }

  try {
    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data.success && data.data) {
      state.customCategories.push(data.data);
      localStorage.setItem('cashflow_categories', JSON.stringify(state.customCategories));
      if (payload.budget) {
        state.budgets[data.data.name] = payload.budget;
        localStorage.setItem('cashflow_budgets', JSON.stringify(state.budgets));
      }

      const shouldSelectInTxModal = state.returnToTxModalAfterCatCreate;
      closeCategoryModal();
      showToast(`Category "${data.data.name}" created!`, 'success');
      renderAllViews();

      // If opened from Add/Edit Transaction modal, refresh tiles and select the newly created category
      if (shouldSelectInTxModal) {
        setModalType(type, data.data.name);
      }
    } else {
      showToast(data.message || 'Failed to create category', 'danger');
    }
  } catch (err) {
    showToast('Server connection failed', 'danger');
  }
}
window.handleCategorySubmit = handleCategorySubmit;

async function deleteCustomCategory(id, name) {
  if (!confirm(`Delete custom category "${name}"? Existing transactions will remain untouched.`)) {
    return;
  }
  try {
    const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      state.customCategories = state.customCategories.filter(c => c._id !== id);
      localStorage.setItem('cashflow_categories', JSON.stringify(state.customCategories));
      for (const k of Object.keys(state.budgets)) {
        if (k.toLowerCase() === name.toLowerCase()) delete state.budgets[k];
      }
      localStorage.setItem('cashflow_budgets', JSON.stringify(state.budgets));
      showToast(`Category "${name}" deleted`, 'success');
      renderAllViews();
    } else {
      showToast(data.message || 'Failed to delete category', 'danger');
    }
  } catch (err) {
    showToast('Server connection failed', 'danger');
  }
}
window.deleteCustomCategory = deleteCustomCategory;

// ========================================================
// 5. TAB SWITCHING (Balance, Spending, Budgets, Summary)
// ========================================================

function switchTab(tabName) {
  state.activeTab = tabName;

  // Toggle view elements
  document.querySelectorAll('.app-view').forEach(view => view.classList.remove('active'));
  const targetView = document.getElementById(`view-${tabName}`);
  if (targetView) targetView.classList.add('active');

  // Toggle bottom nav icons
  document.querySelectorAll('.bottom-nav .nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.tab === tabName);
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (tabName === 'spending') {
    renderSpendingView();
  } else if (tabName === 'budgets') {
    renderBudgetsView();
  } else if (tabName === 'summary') {
    renderSummaryView();
  } else if (tabName === 'ledgers') {
    refreshLedgersData();
  } else {
    renderBalanceView();
  }
}
window.switchTab = switchTab;

// Month Navigation
function changeMonth(delta) {
  const [y, m] = state.currentMonth.split('-');
  const dateObj = new Date(parseInt(y), parseInt(m) - 1 + delta, 1);
  const newY = dateObj.getFullYear();
  const newM = String(dateObj.getMonth() + 1).padStart(2, '0');
  state.currentMonth = `${newY}-${newM}`;

  if (!state.availableMonths.includes(state.currentMonth)) {
    state.availableMonths.unshift(state.currentMonth);
    state.availableMonths.sort().reverse();
  }

  refreshAllData();
}

// ========================================================
// 6. ADD / EDIT TRANSACTION MODALS
// ========================================================

function updateModalDateDisplay() {
  const input = document.getElementById('form-date');
  const display = document.getElementById('form-date-display');
  if (!input || !display) return;
  if (!input.value) {
    display.textContent = 'Select date';
    return;
  }
  const [y, m, d] = input.value.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  display.textContent = dt.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}
window.updateModalDateDisplay = updateModalDateDisplay;

function openModalDatePicker() {
  const input = document.getElementById('form-date');
  if (!input) return;
  if (typeof input.showPicker === 'function') {
    try { input.showPicker(); return; } catch (_) {}
  }
  input.focus();
}
window.openModalDatePicker = openModalDatePicker;

function openAddModal(type = 'expense') {
  state.editingTxId = null;
  state.modalType = type;

  document.getElementById('modal-title').textContent = type === 'income' ? 'Add Income' : 'Add Expense';
  document.getElementById('form-submit-btn').textContent = type === 'income' ? 'Save Income' : 'Save Expense';
  document.getElementById('form-tx-id').value = '';
  document.getElementById('form-amount').value = '';
  document.getElementById('form-notes').value = '';

  const today = new Date().toISOString().split('T')[0];
  document.getElementById('form-date').value = today;
  updateModalDateDisplay();

  const upiRadio = document.querySelector('input[name="paymentMode"][value="UPI"]');
  if (upiRadio) upiRadio.checked = true;

  setModalType(type);
  document.getElementById('tx-modal').classList.remove('hidden');
  setTimeout(() => document.getElementById('form-amount').focus(), 150);
}
window.openAddModal = openAddModal;

function openEditModal(id) {
  const tx = state.transactions.find(t => t._id === id);
  if (!tx) {
    showToast('Transaction not found', 'danger');
    return;
  }

  state.editingTxId = id;
  state.modalType = tx.type;

  document.getElementById('modal-title').textContent = tx.type === 'income' ? 'Edit Income' : 'Edit Expense';
  document.getElementById('form-submit-btn').textContent = tx.type === 'income' ? 'Update Income' : 'Update Expense';
  document.getElementById('form-tx-id').value = tx._id;
  document.getElementById('form-amount').value = tx.amount;
  document.getElementById('form-notes').value = tx.notes || '';

  const txDate = new Date(tx.date);
  const yyyy = txDate.getFullYear();
  const mm = String(txDate.getMonth() + 1).padStart(2, '0');
  const dd = String(txDate.getDate()).padStart(2, '0');
  document.getElementById('form-date').value = `${yyyy}-${mm}-${dd}`;
  updateModalDateDisplay();

  const normalizedMode = (tx.paymentMode === 'Net Banking' || tx.paymentMode === 'Bank Transfer')
    ? 'Bank Transfer'
    : (tx.paymentMode || 'UPI');
  const radios = document.getElementsByName('paymentMode');
  for (let r of radios) {
    if (r.value === normalizedMode) r.checked = true;
  }

  setModalType(tx.type, tx.category);
  document.getElementById('tx-modal').classList.remove('hidden');
  setTimeout(() => document.getElementById('form-amount').focus(), 150);
}
window.openEditModal = openEditModal;

function closeTxModal() {
  document.getElementById('tx-modal').classList.add('hidden');
}
window.closeTxModal = closeTxModal;

// ========================================================
// INCOME & SALARY ENTRIES MODAL (When clicking main balance / income)
// ========================================================

function openIncomeEntriesModal() {
  const sum = state.summary || { totalIncome: 0 };
  const monthLong = getMonthYearFormatted(state.currentMonth, 'long');

  const monthSub = document.getElementById('income-modal-month-sub');
  const totalVal = document.getElementById('income-modal-total-val');
  if (monthSub) monthSub.textContent = monthLong;
  if (totalVal) totalVal.textContent = formatRupees(sum.totalIncome);

  renderIncomeModalList();
  document.getElementById('income-entries-modal').classList.remove('hidden');
}
window.openIncomeEntriesModal = openIncomeEntriesModal;

function closeIncomeEntriesModal() {
  document.getElementById('income-entries-modal').classList.add('hidden');
}
window.closeIncomeEntriesModal = closeIncomeEntriesModal;

function renderIncomeModalList() {
  const container = document.getElementById('income-modal-list');
  if (!container) return;

  const incomeTxList = state.transactions.filter(t => t.type === 'income');
  const monthLong = getMonthYearFormatted(state.currentMonth, 'long');

  if (incomeTxList.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 24px 0; color: var(--text-dim); font-size: 0.88rem;">
        No income or salary entries recorded for ${monthLong}.
      </div>
    `;
    return;
  }

  container.innerHTML = incomeTxList.map(t => {
    const icon = getCategoryIcon('income', t.category);
    const title = t.notes || t.category;
    const sub = t.notes ? `${t.category} · ${formatDateDisplay(t.date)}` : formatDateDisplay(t.date);

    return `
      <div class="activity-item tx-row-item">
        <div class="activity-item-left" onclick="closeIncomeEntriesModal(); openEditModal('${t._id}')" style="cursor: pointer;" title="Tap to edit">
          <div class="activity-icon-bubble">${icon}</div>
          <div class="activity-item-info">
            <span class="activity-item-title">${escapeHtml(title)}</span>
            <span class="activity-item-sub">${escapeHtml(sub)}</span>
          </div>
        </div>
        <div class="tx-row-right">
          <span class="activity-item-amount income">+${formatRupees(t.amount)}</span>
          <div class="tx-action-group">
            <button class="tx-action-btn tx-edit-btn" onclick="closeIncomeEntriesModal(); openEditModal('${t._id}')" title="Edit income entry">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="tx-action-btn tx-trash-btn" onclick="closeIncomeEntriesModal(); confirmDeleteTx('${t._id}')" title="Delete income entry">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function setModalType(type, selectedCategory = null) {
  state.modalType = type;

  const btnIncome = document.getElementById('tab-btn-income');
  const btnExpense = document.getElementById('tab-btn-expense');
  const submitBtn = document.getElementById('form-submit-btn');
  const modalTitle = document.getElementById('modal-title');

  if (type === 'income') {
    btnIncome.classList.add('active');
    btnExpense.classList.remove('active');
    submitBtn.className = 'btn btn-primary';
    submitBtn.textContent = state.editingTxId ? 'Update Income' : 'Save Income';
    if (modalTitle) modalTitle.textContent = state.editingTxId ? 'Edit Income' : 'Add Income';
  } else {
    btnExpense.classList.add('active');
    btnIncome.classList.remove('active');
    submitBtn.className = 'btn btn-primary';
    submitBtn.textContent = state.editingTxId ? 'Update Expense' : 'Save Expense';
    if (modalTitle) modalTitle.textContent = state.editingTxId ? 'Edit Expense' : 'Add Expense';
  }

  const categoryInput = document.getElementById('form-category');
  const chipsRow = document.getElementById('category-chips-row');
  const catList = getCategories(type);
  const activeCat = normalizeLegacyCategory(type, selectedCategory) || catList[0].name;

  categoryInput.value = activeCat;

  chipsRow.innerHTML = catList.map(c => {
    const safeArg = escapeHtml(c.name).replace(/'/g, "\\'");
    const iconHtml = getCategoryIcon(type, c.name);
    return `
      <button type="button" class="category-tile-btn ${activeCat === c.name ? 'selected' : ''}" 
              data-category="${escapeHtml(c.name)}"
              onclick="selectCategoryChip('${safeArg}')">
        <span class="category-tile-icon">${iconHtml}</span>
        <span class="category-tile-label">${escapeHtml(c.name)}</span>
      </button>
    `;
  }).join('') + `
    <button type="button" class="category-tile-btn category-tile-new" onclick="openCategoryModal('${type}', true)">
      <span class="category-tile-icon">＋</span>
      <span class="category-tile-label">New</span>
    </button>
  `;
}
window.setModalType = setModalType;

function selectCategoryChip(catName) {
  const input = document.getElementById('form-category');
  if (input) input.value = catName;
  document.querySelectorAll('#category-chips-row .category-tile-btn').forEach(btn => {
    btn.classList.toggle('selected', btn.dataset.category === catName);
  });
}
window.selectCategoryChip = selectCategoryChip;

async function handleTxSubmit(e) {
  e.preventDefault();

  const id = document.getElementById('form-tx-id').value;
  const amount = parseFloat(document.getElementById('form-amount').value);
  const category = document.getElementById('form-category').value;
  const date = document.getElementById('form-date').value;
  const notes = document.getElementById('form-notes').value;
  
  let paymentMode = 'UPI';
  const selectedMode = document.querySelector('input[name="paymentMode"]:checked');
  if (selectedMode) paymentMode = selectedMode.value;

  if (isNaN(amount) || amount <= 0) {
    showToast('Please enter a valid amount', 'danger');
    return;
  }

  const payload = {
    type: state.modalType,
    amount,
    category,
    paymentMode,
    date,
    notes
  };

  try {
    const res = await fetch(id ? `/api/transactions/${id}` : '/api/transactions', {
      method: id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (data.success) {
      showToast(
        id ? 'Transaction updated!' : 
        (state.modalType === 'income' ? `Income of ${formatRupees(amount)} added!` : `Expense of ${formatRupees(amount)} added!`),
        'success'
      );
      closeTxModal();
      await refreshAllData();

      // Budget alert check for expenses
      if (state.modalType === 'expense') {
        const catBudget = getCategoryBudget(category);
        if (catBudget > 0) {
          const spentNow = getExpenseSpentForCategory(category);
          const pctNow = Math.round((spentNow / catBudget) * 100);
          if (spentNow > catBudget) {
            showToast(`⚠️ ${category} budget exceeded by ${formatRupees(spentNow - catBudget)}!`, 'danger');
          } else if (pctNow >= 80) {
            showToast(`⚡ ${category} budget is at ${pctNow}% (${formatRupees(catBudget - spentNow)} left)`, 'info');
          }
        }
      }
    } else {
      showToast(data.message || 'Operation failed', 'danger');
    }
  } catch (err) {
    showToast('Server connection failed', 'danger');
  }
}
window.handleTxSubmit = handleTxSubmit;

// Delete Transactions / Vault / Debt (with Confirmation Modal)
function confirmDeleteTx(id) {
  state.pendingDeleteId = id;
  state.pendingDeleteKind = 'tx';
  document.getElementById('delete-modal-title').textContent = 'Delete Transaction';
  document.getElementById('delete-modal-message').textContent =
    'Are you sure you want to delete this transaction? Your remaining balance will automatically recalculate.';
  document.getElementById('delete-modal').classList.remove('hidden');
}
window.confirmDeleteTx = confirmDeleteTx;

function confirmDeleteVault(id) {
  state.pendingDeleteId = id;
  state.pendingDeleteKind = 'vault';
  document.getElementById('delete-modal-title').textContent = 'Delete Vault Entry';
  document.getElementById('delete-modal-message').textContent =
    'Are you sure you want to delete this savings vault entry? This will not affect your main balance.';
  document.getElementById('delete-modal').classList.remove('hidden');
}
window.confirmDeleteVault = confirmDeleteVault;

function confirmDeleteDebt(id) {
  state.pendingDeleteId = id;
  state.pendingDeleteKind = 'debt';
  document.getElementById('delete-modal-title').textContent = 'Delete Debt Record';
  document.getElementById('delete-modal-message').textContent =
    'Are you sure you want to delete this lend/borrow record? This action cannot be undone.';
  document.getElementById('delete-modal').classList.remove('hidden');
}
window.confirmDeleteDebt = confirmDeleteDebt;

function closeDeleteModal() {
  state.pendingDeleteId = null;
  state.pendingDeleteKind = 'tx';
  document.getElementById('delete-modal').classList.add('hidden');
}
window.closeDeleteModal = closeDeleteModal;

async function executeDeleteTx() {
  if (!state.pendingDeleteId) return;
  const kind = state.pendingDeleteKind || 'tx';
  const id = state.pendingDeleteId;

  const url = kind === 'vault'
    ? `/api/vault/${id}`
    : (kind === 'debt' ? `/api/debts/${id}` : `/api/transactions/${id}`);

  try {
    const res = await fetch(url, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      const msg = kind === 'vault'
        ? 'Vault entry deleted'
        : (kind === 'debt' ? 'Debt record deleted' : 'Transaction deleted');
      showToast(msg, 'success');
      closeDeleteModal();
      if (kind === 'tx') {
        await refreshAllData();
      } else {
        await refreshLedgersData();
      }
    } else {
      showToast(data.message || 'Delete failed', 'danger');
    }
  } catch (err) {
    showToast('Failed to delete entry', 'danger');
  }
}

// ========================================================
// SEPARATE LEDGERS: SAVINGS VAULT & LEND/BORROW TRACKER
// ========================================================

function renderHomeLedgerCards() {
  const vaultSub = document.getElementById('home-vault-total-sub');
  const debtsSub = document.getElementById('home-debts-total-sub');
  const ls = state.ledgerSummary || { vaultTotal: 0, totalToReceive: 0, totalToPay: 0 };

  if (vaultSub) {
    vaultSub.textContent = `${formatRupees(ls.vaultTotal || 0)} saved`;
  }
  if (debtsSub) {
    const toGet = ls.totalToReceive || 0;
    const toPay = ls.totalToPay || 0;
    if (toGet === 0 && toPay === 0) {
      debtsSub.textContent = 'All settled';
    } else {
      debtsSub.textContent = `+${formatRupees(toGet)} / -${formatRupees(toPay)}`;
    }
  }
}

function openLedgersView(subTab = 'vault') {
  state.activeLedgerTab = subTab;
  switchTab('ledgers');
  switchLedgerSubTab(subTab);
}
window.openLedgersView = openLedgersView;

function switchLedgerSubTab(subTab) {
  state.activeLedgerTab = subTab;
  const tabVault = document.getElementById('ledger-tab-vault');
  const tabDebts = document.getElementById('ledger-tab-debts');
  const panelVault = document.getElementById('ledger-panel-vault');
  const panelDebts = document.getElementById('ledger-panel-debts');

  if (tabVault) tabVault.classList.toggle('active', subTab === 'vault');
  if (tabDebts) tabDebts.classList.toggle('active', subTab === 'debts');
  if (panelVault) panelVault.classList.toggle('hidden', subTab !== 'vault');
  if (panelDebts) panelDebts.classList.toggle('hidden', subTab !== 'debts');
}
window.switchLedgerSubTab = switchLedgerSubTab;

async function refreshLedgersData() {
  try {
    const [vRes, dRes] = await Promise.all([
      fetch('/api/vault').then(r => r.json()),
      fetch('/api/debts').then(r => r.json())
    ]);

    if (vRes.success && vRes.data) {
      state.vaultTotalSaved = vRes.data.totalSaved || 0;
      state.vaultByLabel = vRes.data.byLabel || {};
      state.vaultEntries = vRes.data.entries || [];
    }
    if (dRes.success && dRes.data) {
      state.debtTotalToReceive = dRes.data.totalToReceive || 0;
      state.debtTotalToPay = dRes.data.totalToPay || 0;
      state.debtEntries = dRes.data.entries || [];
    }

    state.ledgerSummary = {
      vaultTotal: state.vaultTotalSaved,
      totalToReceive: state.debtTotalToReceive,
      totalToPay: state.debtTotalToPay
    };
    localStorage.setItem('cashflow_ledger_summary', JSON.stringify(state.ledgerSummary));

    renderHomeLedgerCards();
    renderVaultPanel();
    renderDebtsPanel();
  } catch (err) {
    console.error('Failed to load separate ledgers:', err);
  }
}

function renderVaultPanel() {
  const totalEl = document.getElementById('vault-total-val');
  const countEl = document.getElementById('vault-entries-count');
  const chipsEl = document.getElementById('vault-label-chips');
  const listEl = document.getElementById('vault-entries-list');
  const filteredBalEl = document.getElementById('vault-filtered-balance');
  if (!listEl) return;

  if (totalEl) totalEl.textContent = formatRupees(state.vaultTotalSaved);
  if (countEl) countEl.textContent = `${state.vaultEntries.length} entries`;

  // Render Label Chips (e.g. All, Umma ₹5,000, Gold ₹10,000)
  const labels = Object.entries(state.vaultByLabel || {});
  if (chipsEl) {
    let chipsHtml = `
      <button type="button" class="chip-pill ${state.vaultLabelFilter === 'all' ? 'active' : ''}" onclick="setVaultLabelFilter('all')">
        All (${formatRupees(state.vaultTotalSaved)})
      </button>
    `;
    labels.forEach(([label, bal]) => {
      const safeArg = escapeHtml(label).replace(/'/g, "\\'");
      const isActive = state.vaultLabelFilter.toLowerCase() === label.toLowerCase();
      chipsHtml += `
        <button type="button" class="chip-pill ${isActive ? 'active' : ''}" onclick="setVaultLabelFilter('${safeArg}')">
          ${escapeHtml(label)} · ${formatRupees(bal)}
        </button>
      `;
    });
    chipsEl.innerHTML = chipsHtml;
  }

  let filtered = state.vaultEntries || [];
  if (state.vaultLabelFilter !== 'all') {
    filtered = filtered.filter(e => (e.title || '').toLowerCase() === state.vaultLabelFilter.toLowerCase());
    if (filteredBalEl) {
      const bal = filtered.reduce((acc, e) => acc + (e.entryType === 'withdraw' ? -e.amount : e.amount), 0);
      filteredBalEl.textContent = `Balance: ${formatRupees(bal)}`;
    }
  } else if (filteredBalEl) {
    filteredBalEl.textContent = '';
  }

  if (filtered.length === 0) {
    listEl.innerHTML = `
      <div style="text-align: center; padding: 26px 12px; color: var(--text-dim); font-size: 0.85rem;">
        No savings or safekeeping entries yet. Tap <b>+ Add / Save</b> above to start.
      </div>
    `;
    return;
  }

  listEl.innerHTML = filtered.map(e => {
    const isWithdraw = e.entryType === 'withdraw';
    const subParts = [formatDateDisplay(e.date)];
    if (e.notes) subParts.push(e.notes);
    const svgIcon = isWithdraw
      ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fb7185" stroke-width="2.4"><line x1="5" y1="12" x2="19" y2="12"/></svg>`
      : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4ade80" stroke-width="2.4"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`;

    return `
      <div class="activity-item tx-row-item">
        <div class="activity-item-left" onclick="openEditVaultModal('${e._id}')" style="cursor: pointer;" title="Tap to edit">
          <div class="activity-icon-bubble">${svgIcon}</div>
          <div class="activity-item-info">
            <span class="activity-item-title">${escapeHtml(e.title)}</span>
            <span class="activity-item-sub">${escapeHtml(subParts.join(' · '))}</span>
          </div>
        </div>
        <div class="tx-row-right">
          <span class="activity-item-amount ${isWithdraw ? 'expense' : 'income'}">${isWithdraw ? '-' : '+'}${formatRupees(e.amount)}</span>
          <div class="tx-action-group">
            <button type="button" class="tx-action-btn tx-edit-btn" onclick="openEditVaultModal('${e._id}')" title="Edit entry">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button type="button" class="tx-action-btn tx-trash-btn" onclick="confirmDeleteVault('${e._id}')" title="Delete entry">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function setVaultLabelFilter(label) {
  state.vaultLabelFilter = label;
  renderVaultPanel();
}
window.setVaultLabelFilter = setVaultLabelFilter;

function openVaultModal(entryType = 'add') {
  document.getElementById('vault-form-id').value = '';
  document.getElementById('vault-form-amount').value = '';
  document.getElementById('vault-form-title').value = state.vaultLabelFilter !== 'all' ? state.vaultLabelFilter : '';
  document.getElementById('vault-form-notes').value = '';
  document.getElementById('vault-form-date').value = new Date().toISOString().split('T')[0];

  setVaultModalType(entryType);
  renderVaultQuickLabels();
  document.getElementById('vault-modal').classList.remove('hidden');
  setTimeout(() => document.getElementById('vault-form-amount').focus(), 120);
}
window.openVaultModal = openVaultModal;

function openEditVaultModal(id) {
  const entry = (state.vaultEntries || []).find(e => e._id === id);
  if (!entry) return;

  document.getElementById('vault-form-id').value = entry._id;
  document.getElementById('vault-form-amount').value = entry.amount;
  document.getElementById('vault-form-title').value = entry.title;
  document.getElementById('vault-form-notes').value = entry.notes || '';

  const d = new Date(entry.date);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  document.getElementById('vault-form-date').value = `${yyyy}-${mm}-${dd}`;

  setVaultModalType(entry.entryType || 'add', true);
  renderVaultQuickLabels();
  document.getElementById('vault-modal').classList.remove('hidden');
}
window.openEditVaultModal = openEditVaultModal;

function closeVaultModal() {
  document.getElementById('vault-modal').classList.add('hidden');
}
window.closeVaultModal = closeVaultModal;

function setVaultModalType(type, isEdit = false) {
  state.vaultModalType = type;
  const btnAdd = document.getElementById('vault-tab-add');
  const btnWithdraw = document.getElementById('vault-tab-withdraw');
  const titleEl = document.getElementById('vault-modal-title');
  const submitBtn = document.getElementById('vault-submit-btn');

  if (btnAdd) btnAdd.classList.toggle('active', type === 'add');
  if (btnWithdraw) btnWithdraw.classList.toggle('active', type === 'withdraw');

  const editing = isEdit || Boolean(document.getElementById('vault-form-id').value);
  if (titleEl) {
    titleEl.textContent = editing
      ? (type === 'withdraw' ? 'Edit Withdrawal' : 'Edit Saved Entry')
      : (type === 'withdraw' ? 'Withdraw from Vault' : 'Add to Savings Vault');
  }
  if (submitBtn) {
    submitBtn.textContent = editing ? 'Update Entry' : (type === 'withdraw' ? 'Save Withdrawal' : 'Save Entry');
  }
}
window.setVaultModalType = setVaultModalType;

function renderVaultQuickLabels() {
  const container = document.getElementById('vault-quick-labels');
  if (!container) return;
  const existing = Object.keys(state.vaultByLabel || {});
  const defaults = ['Umma', 'Savings', 'Gold Fund'];
  const combined = [...new Set([...existing, ...defaults])].slice(0, 6);

  container.innerHTML = combined.map(lbl => {
    const safeArg = escapeHtml(lbl).replace(/'/g, "\\'");
    return `<button type="button" class="quick-label-chip" onclick="document.getElementById('vault-form-title').value='${safeArg}'">${escapeHtml(lbl)}</button>`;
  }).join('');
}

async function handleVaultSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('vault-form-id').value;
  const title = document.getElementById('vault-form-title').value.trim();
  const amount = parseFloat(document.getElementById('vault-form-amount').value);
  const date = document.getElementById('vault-form-date').value;
  const notes = document.getElementById('vault-form-notes').value.trim();

  if (!title || isNaN(amount) || amount <= 0) {
    showToast('Please enter valid label and amount', 'danger');
    return;
  }

  try {
    const res = await fetch(id ? `/api/vault/${id}` : '/api/vault', {
      method: id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, entryType: state.vaultModalType, amount, date, notes })
    });
    const data = await res.json();
    if (data.success) {
      showToast(id ? 'Vault entry updated!' : 'Saved to Vault!', 'success');
      closeVaultModal();
      await refreshLedgersData();
    } else {
      showToast(data.message || 'Operation failed', 'danger');
    }
  } catch (err) {
    showToast('Server connection failed', 'danger');
  }
}
window.handleVaultSubmit = handleVaultSubmit;

// ========================================================
// LEND & BORROW PANEL & MODAL
// ========================================================

function renderDebtsPanel() {
  const receiveEl = document.getElementById('debts-receive-val');
  const payEl = document.getElementById('debts-pay-val');
  const pendingCountEl = document.getElementById('debts-pending-count');
  const listEl = document.getElementById('debts-entries-list');
  if (!listEl) return;

  if (receiveEl) receiveEl.textContent = formatRupees(state.debtTotalToReceive);
  if (payEl) payEl.textContent = formatRupees(state.debtTotalToPay);

  const pendingCount = (state.debtEntries || []).filter(d => d.status === 'pending').length;
  if (pendingCountEl) pendingCountEl.textContent = `${pendingCount} pending`;

  // Update filter chip active state
  document.querySelectorAll('#debts-filter-chips .chip-pill').forEach(btn => {
    const txt = btn.textContent.trim().toLowerCase();
    const match =
      (state.debtFilter === 'all' && txt === 'all') ||
      (state.debtFilter === 'lent' && txt === 'to receive') ||
      (state.debtFilter === 'borrowed' && txt === 'to pay') ||
      (state.debtFilter === 'settled' && txt === 'settled');
    btn.classList.toggle('active', match);
  });

  let filtered = state.debtEntries || [];
  if (state.debtFilter === 'lent') {
    filtered = filtered.filter(d => d.type === 'lent' && d.status === 'pending');
  } else if (state.debtFilter === 'borrowed') {
    filtered = filtered.filter(d => d.type === 'borrowed' && d.status === 'pending');
  } else if (state.debtFilter === 'settled') {
    filtered = filtered.filter(d => d.status === 'settled');
  }

  if (filtered.length === 0) {
    listEl.innerHTML = `
      <div style="text-align: center; padding: 26px 12px; color: var(--text-dim); font-size: 0.85rem;">
        No lend or borrow records found here.
      </div>
    `;
    return;
  }

  listEl.innerHTML = filtered.map(d => {
    const isLent = d.type === 'lent';
    const isSettled = d.status === 'settled';
    const badgeClass = isSettled ? 'settled' : (isLent ? 'lent' : 'borrowed');
    const badgeText = isSettled ? 'Settled' : (isLent ? 'To Receive' : 'To Pay');
    const subParts = [formatDateDisplay(d.date)];
    if (d.notes) subParts.push(d.notes);

    const svgIcon = isLent
      ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4ade80" stroke-width="2.2"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>`
      : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fb7185" stroke-width="2.2"><line x1="17" y1="7" x2="7" y2="17"/><polyline points="17 17 7 17 7 7"/></svg>`;

    return `
      <div class="activity-item tx-row-item ${isSettled ? 'is-settled' : ''}">
        <div class="activity-item-left" onclick="openEditDebtModal('${d._id}')" style="cursor: pointer;" title="Tap to edit">
          <div class="activity-icon-bubble">${svgIcon}</div>
          <div class="activity-item-info">
            <div style="display: flex; align-items: center; gap: 6px;">
              <span class="activity-item-title">${escapeHtml(d.personName)}</span>
              <span class="debt-status-badge ${badgeClass}">${badgeText}</span>
            </div>
            <span class="activity-item-sub">${escapeHtml(subParts.join(' · '))}</span>
          </div>
        </div>
        <div class="tx-row-right">
          <span class="activity-item-amount ${isLent ? 'income' : 'expense'}">${formatRupees(d.amount)}</span>
          <div class="tx-action-group">
            <button type="button" class="tx-action-btn tx-settle-btn" onclick="toggleDebtStatus('${d._id}', '${isSettled ? 'pending' : 'settled'}')" title="${isSettled ? 'Reopen as pending' : 'Mark as settled'}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="20 6 9 17 4 12"/></svg>
            </button>
            <button type="button" class="tx-action-btn tx-edit-btn" onclick="openEditDebtModal('${d._id}')" title="Edit record">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button type="button" class="tx-action-btn tx-trash-btn" onclick="confirmDeleteDebt('${d._id}')" title="Delete record">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function setDebtFilter(filter) {
  state.debtFilter = filter;
  renderDebtsPanel();
}
window.setDebtFilter = setDebtFilter;

function openDebtModal(type = 'lent') {
  document.getElementById('debt-form-id').value = '';
  document.getElementById('debt-form-amount').value = '';
  document.getElementById('debt-form-person').value = '';
  document.getElementById('debt-form-notes').value = '';
  document.getElementById('debt-form-date').value = new Date().toISOString().split('T')[0];

  setDebtModalType(type);
  document.getElementById('debt-modal').classList.remove('hidden');
  setTimeout(() => document.getElementById('debt-form-amount').focus(), 120);
}
window.openDebtModal = openDebtModal;

function openEditDebtModal(id) {
  const entry = (state.debtEntries || []).find(d => d._id === id);
  if (!entry) return;

  document.getElementById('debt-form-id').value = entry._id;
  document.getElementById('debt-form-amount').value = entry.amount;
  document.getElementById('debt-form-person').value = entry.personName;
  document.getElementById('debt-form-notes').value = entry.notes || '';

  const d = new Date(entry.date);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  document.getElementById('debt-form-date').value = `${yyyy}-${mm}-${dd}`;

  setDebtModalType(entry.type || 'lent', true);
  document.getElementById('debt-modal').classList.remove('hidden');
}
window.openEditDebtModal = openEditDebtModal;

function closeDebtModal() {
  document.getElementById('debt-modal').classList.add('hidden');
}
window.closeDebtModal = closeDebtModal;

function setDebtModalType(type, isEdit = false) {
  state.debtModalType = type;
  const btnLent = document.getElementById('debt-tab-lent');
  const btnBorrowed = document.getElementById('debt-tab-borrowed');
  const titleEl = document.getElementById('debt-modal-title');
  const submitBtn = document.getElementById('debt-submit-btn');

  if (btnLent) btnLent.classList.toggle('active', type === 'lent');
  if (btnBorrowed) btnBorrowed.classList.toggle('active', type === 'borrowed');

  const editing = isEdit || Boolean(document.getElementById('debt-form-id').value);
  if (titleEl) {
    titleEl.textContent = editing
      ? 'Edit Lend / Borrow'
      : (type === 'lent' ? 'Money Lent (To Receive)' : 'Money Borrowed (To Pay)');
  }
  if (submitBtn) {
    submitBtn.textContent = editing ? 'Update Record' : 'Save Record';
  }
}
window.setDebtModalType = setDebtModalType;

async function handleDebtSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('debt-form-id').value;
  const personName = document.getElementById('debt-form-person').value.trim();
  const amount = parseFloat(document.getElementById('debt-form-amount').value);
  const date = document.getElementById('debt-form-date').value;
  const notes = document.getElementById('debt-form-notes').value.trim();

  if (!personName || isNaN(amount) || amount <= 0) {
    showToast('Please enter valid person name and amount', 'danger');
    return;
  }

  try {
    const res = await fetch(id ? `/api/debts/${id}` : '/api/debts', {
      method: id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: state.debtModalType, personName, amount, date, notes })
    });
    const data = await res.json();
    if (data.success) {
      showToast(id ? 'Record updated!' : 'Record saved!', 'success');
      closeDebtModal();
      await refreshLedgersData();
    } else {
      showToast(data.message || 'Operation failed', 'danger');
    }
  } catch (err) {
    showToast('Server connection failed', 'danger');
  }
}
window.handleDebtSubmit = handleDebtSubmit;

async function toggleDebtStatus(id, nextStatus) {
  try {
    const res = await fetch(`/api/debts/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus })
    });
    const data = await res.json();
    if (data.success) {
      showToast(nextStatus === 'settled' ? 'Marked as settled!' : 'Reopened as pending', 'success');
      await refreshLedgersData();
    }
  } catch (err) {
    showToast('Failed to update status', 'danger');
  }
}
window.toggleDebtStatus = toggleDebtStatus;

// Floating Action Button
function openFabMenu() {
  document.getElementById('fab-menu').classList.remove('hidden');
}
window.openFabMenu = openFabMenu;

function closeFabMenu() {
  document.getElementById('fab-menu').classList.add('hidden');
}
window.closeFabMenu = closeFabMenu;

// Search in Spending View
function clearSearch() {
  const input = document.getElementById('tx-search-input');
  input.value = '';
  state.searchQuery = '';
  document.getElementById('tx-search-clear').classList.add('hidden');
  renderSpendingView();
}
window.clearSearch = clearSearch;

function exportCsv() {
  window.location.href = `/api/export/csv?month=${state.currentMonth}`;
}
window.exportCsv = exportCsv;

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/[&<>"']/g, m => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[m]));
}

// ========================================================
// SPLASH LOADER CONTROLLER
// ========================================================

function hideAppLoader() {
  const loader = document.getElementById('app-loader');
  document.body.classList.remove('app-loading');
  if (!loader || loader.classList.contains('fade-out')) return;

  loader.classList.add('fade-out');
  setTimeout(() => {
    loader.style.display = 'none';
  }, 420);
}

// ========================================================
// INITIALIZATION
// ========================================================

document.addEventListener('DOMContentLoaded', async () => {
  // Month Navigator
  document.getElementById('prev-month-btn').addEventListener('click', () => changeMonth(-1));
  document.getElementById('next-month-btn').addEventListener('click', () => changeMonth(1));
  document.getElementById('month-picker-select').addEventListener('change', (e) => {
    state.currentMonth = e.target.value;
    refreshAllData();
  });

  // Delete Action
  document.getElementById('confirm-delete-btn').addEventListener('click', executeDeleteTx);

  // Search in Spending
  const searchInput = document.getElementById('tx-search-input');
  const searchClear = document.getElementById('tx-search-clear');
  let searchTimeout = null;

  searchInput.addEventListener('input', (e) => {
    const val = e.target.value;
    searchClear.classList.toggle('hidden', !val);
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      state.searchQuery = val;
      renderSpendingView();
    }, 200);
  });

  // Category select sync
  document.getElementById('form-category').addEventListener('change', (e) => {
    selectCategoryChip(e.target.value);
  });

  // Escape key support
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeTxModal();
      closeDeleteModal();
      closeFabMenu();
      closeIncomeEntriesModal();
      closeBudgetModal();
      closeCategoryModal();
      closeVaultModal();
      closeDebtModal();
    }
  });

  // Initial Load with Splash Cover
  const loadStart = Date.now();
  const minDisplayMs = 350;
  const slowServerTimer = setTimeout(() => {
    const statusEl = document.getElementById('loader-status-text');
    if (statusEl) {
      statusEl.textContent = 'Waking up server, please wait...';
    }
  }, 4000);

  try {
    await refreshAllData();
  } catch (err) {
    console.error('Initial load error:', err);
  } finally {
    clearTimeout(slowServerTimer);
    const elapsed = Date.now() - loadStart;
    const remaining = Math.max(0, minDisplayMs - elapsed);
    setTimeout(hideAppLoader, remaining);
  }
});
