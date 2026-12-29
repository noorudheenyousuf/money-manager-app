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
  ledgerSummary: { vaultTotal: 0, vaultCardCount: 0, totalToReceive: 0, totalToPay: 0 },
  vaultCards: [],
  openVaultCardId: null, // card whose history is unfolded
  vaultHistory: null, // { cardId, entries } for the full history page
  shownVaultBefore: new Set(), // history entries showing the balance before them
  vaultEntryForm: null, // open add/withdraw sheet: { cardId, action, entryId? }
  debtEntries: [],
  debtTotalToReceive: 0,
  debtTotalToPay: 0,
  debtFilter: 'pending', // 'pending' | 'lent' | 'borrowed' | 'settled'
  debtModalType: 'lent',
  selectedDonutIndex: -1,
  fabMorphTimer: null,
  activeTab: 'balance', // 'balance' | 'spending' | 'budgets' | 'summary' | 'vault' | 'debts'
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

let toastTimer = null;

// One message at a time: a new one takes the place of the last
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  const icon = document.createElement('span');
  icon.textContent = type === 'success' ? '✅' : 'ℹ️';
  const text = document.createElement('span');
  text.textContent = message;
  toast.append(icon, text);

  container.replaceChildren(toast);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.remove(), 3000);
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
    state.debtEntries = JSON.parse(localStorage.getItem('cashflow_debts')) || state.debtEntries;
    state.vaultCards = JSON.parse(localStorage.getItem('cashflow_vault_cards')) || state.vaultCards;
  } catch (_) {}
  return hasCache;
}

// ========================================================
// INSTANT LOCAL CHANGES (saved to the server by outbox.js)
// ========================================================

function saveStateToCache() {
  try {
    const month = state.currentMonth;
    if (state.summary) {
      localStorage.setItem(`cashflow_summary_${month}`, JSON.stringify(state.summary));
      localStorage.setItem(`cashflow_txs_${month}`, JSON.stringify(state.transactions));
    }
    localStorage.setItem('cashflow_categories', JSON.stringify(state.customCategories));
    localStorage.setItem('cashflow_budgets', JSON.stringify(state.budgets));
    localStorage.setItem('cashflow_ledger_summary', JSON.stringify(state.ledgerSummary));
    localStorage.setItem('cashflow_debts', JSON.stringify(state.debtEntries));
    localStorage.setItem('cashflow_vault_cards', JSON.stringify(state.vaultCards));
  } catch (_) {}
}

// Runs a server read, but drops the answer if something was changed meanwhile:
// it would briefly undo what is already on screen. The outbox refreshes once it is empty.
async function readUnlessChanged(read) {
  const version = outbox.version;
  const result = await read();
  return hasPendingWrites() || version !== outbox.version ? null : result;
}

function closeAfterSubmit(closeFn) {
  closeFn();
  document.documentElement.classList.add('tap-shield');
  setTimeout(() => document.documentElement.classList.remove('tap-shield'), 400);
}

function isModalOpen(id) {
  return !document.getElementById(id).classList.contains('hidden');
}

const roundMoney = n => Math.round(n * 100) / 100;

// Add (sign 1) or take away (sign -1) one transaction from the month's totals
function applyTxToSummary(tx, sign) {
  const sum = state.summary;
  if (!sum) return;
  const month = String(tx.date).slice(0, 7);
  const amount = sign * Number(tx.amount);
  const net = tx.type === 'income' ? amount : -amount;

  if (month === state.currentMonth) {
    const totalKey = tx.type === 'income' ? 'totalIncome' : 'totalExpense';
    sum[totalKey] = roundMoney((sum[totalKey] || 0) + amount);
    sum.balance = roundMoney(sum.totalIncome - sum.totalExpense);
    sum.categoryTotals = { income: {}, expense: {}, ...sum.categoryTotals };
    const totals = sum.categoryTotals[tx.type];
    totals[tx.category] = roundMoney((totals[tx.category] || 0) + amount);
    if (totals[tx.category] <= 0) delete totals[tx.category];
  } else if (month < state.currentMonth) {
    sum.previousBalance = roundMoney((sum.previousBalance || 0) + net);
  }
  sum.cumulativeBalance = roundMoney((sum.previousBalance || 0) + (sum.balance || 0));

  if (sign > 0 && sum.availableMonths && !sum.availableMonths.includes(month)) {
    sum.availableMonths = [...sum.availableMonths, month].sort().reverse();
    state.availableMonths = sum.availableMonths;
  }
}

// before / after: the transaction as it was and as it will be (null for add / delete)
function changeTransactionLocally(before, after) {
  if (before) {
    applyTxToSummary(before, -1);
    state.transactions = state.transactions.filter(t => t._id !== before._id);
  }
  if (after) {
    applyTxToSummary(after, 1);
    if (String(after.date).slice(0, 7) === state.currentMonth) {
      state.transactions = [...state.transactions, after].sort((x, y) =>
        new Date(y.date) - new Date(x.date) || new Date(y.createdAt || 0) - new Date(x.createdAt || 0));
    }
  }
  saveStateToCache();
  renderAllViews();
}

function updateLedgerTotals() {
  const owed = type => roundMoney(state.debtEntries
    .filter(d => d.type === type && d.status === 'pending')
    .reduce((sum, d) => sum + (Number(d.amount) || 0), 0));
  state.debtTotalToReceive = owed('lent');
  state.debtTotalToPay = owed('borrowed');
}

function changeDebtsLocally(entries) {
  state.debtEntries = [...entries].sort((x, y) =>
    x.status.localeCompare(y.status) || new Date(y.date) - new Date(x.date) ||
    new Date(y.createdAt || 0) - new Date(x.createdAt || 0));
  updateLedgerTotals();
  state.ledgerSummary = {
    ...(state.ledgerSummary || {}),
    totalToReceive: state.debtTotalToReceive,
    totalToPay: state.debtTotalToPay
  };
  saveStateToCache();
  renderHomeLedgerCards();
  renderDebtsPanel();
}

function changeVaultLocally(cards) {
  state.vaultCards = cards;
  state.ledgerSummary = {
    ...(state.ledgerSummary || {}),
    vaultTotal: roundMoney(cards.reduce((sum, c) => sum + (Number(c.balance) || 0), 0)),
    vaultCardCount: cards.length
  };
  saveStateToCache();
  renderHomeLedgerCards();
  renderVaultCardsList();
  if (state.vaultHistory) renderVaultHistory();
}

// The outbox is empty: bring in the server's own figures
outbox.onDrained = kinds => {
  refreshAllData();
  if (kinds.has('debt') || state.activeTab === 'debts') refreshDebtsData();
  if (kinds.has('vault') || state.activeTab === 'vault') refreshVaultCards();
  if (state.activeTab === 'vault-history') loadVaultHistory();
};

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
  const hasCache = hydrateFromCache(targetMonth);
  const version = outbox.version;
  renderAllViews();

  // 2. Fetch live data in background with a single combined request
  setSyncingState(true);
  try {
    const res = await fetch(`/api/dashboard?month=${targetMonth}`);
    if (!res.ok) throw new Error('Dashboard endpoint unavailable');
    const payload = await res.json();

    // Ignore stale response if user switched months while waiting
    if (reqId !== latestRefreshId) return;
    // Keep what is on screen while changes are still being saved
    if (hasCache && (hasPendingWrites() || version !== outbox.version)) return;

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
    if (hasPendingWrites() || version !== outbox.version) return;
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

// Long amounts get smaller type so that they always fit in full
function setAmountText(el, amount, maxChars) {
  el.textContent = formatRupees(amount);
  el.classList.toggle('is-long', el.textContent.length > maxChars);
}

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

  const monthNameOnly = (() => {
    const [y, m] = (state.currentMonth || getCurrentMonthStr()).split('-');
    return new Date(parseInt(y, 10), parseInt(m, 10) - 1, 1).toLocaleDateString('en-IN', { month: 'long' });
  })();
  const isTotal = state.balanceMode === 'total';
  const prevBal = sum.previousBalance || 0;
  const totalInHand = sum.cumulativeBalance !== undefined
    ? sum.cumulativeBalance
    : (sum.balance + prevBal);
  const displayBalance = isTotal ? totalInHand : sum.balance;

  // Segmented Switch: This month | Total
  const btnMonth = document.getElementById('seg-btn-month');
  const btnTotal = document.getElementById('seg-btn-total');
  if (btnMonth) btnMonth.classList.toggle('active', !isTotal);
  if (btnTotal) btnTotal.classList.toggle('active', isTotal);

  const heroCardTag = document.getElementById('hero-card-tag');
  if (heroCardTag) {
    heroCardTag.textContent = isTotal ? 'Total money in hand' : `Money left · ${monthNameOnly}`;
  }

  const heroBalanceEl = document.getElementById('hero-balance-val');
  setAmountText(heroBalanceEl, displayBalance, 11);
  heroBalanceEl.classList.toggle('text-danger', displayBalance < 0);

  // Carryover Note (shown ONLY in Total mode)
  const carryoverNote = document.getElementById('hero-carryover-note');
  carryoverNote.classList.toggle('hidden', !isTotal);
  carryoverNote.textContent = `Includes ${formatRupees(prevBal)} saved from previous months`;

  // Progress Bar & Spend Summary follow the switch
  const fundsBase = isTotal ? (sum.totalIncome + prevBal) : sum.totalIncome;
  const spentPct = fundsBase > 0 ? Math.min(Math.round((sum.totalExpense / fundsBase) * 100), 100) : 0;
  document.getElementById('hero-progress-fill').style.width = `${spentPct}%`;
  document.getElementById('hero-spent-summary-text').textContent =
    `${spentPct}% of ${isTotal ? 'total funds' : 'income'} spent`;

  // Income / Spent
  setAmountText(document.getElementById('hero-income-val'), sum.totalIncome, 9);
  setAmountText(document.getElementById('hero-expense-val'), sum.totalExpense, 9);

  // Daily Allowance follows the switch
  const allowanceNote = document.getElementById('hero-daily-allowance-note');
  const showAllowance = sum.isCurrentMonth && sum.daysLeft > 0;
  allowanceNote.classList.toggle('hidden', !showAllowance);
  if (showAllowance) {
    const dailyVal = displayBalance > 0 ? Math.round(displayBalance / sum.daysLeft) : 0;
    setAmountText(document.getElementById('hero-daily-allowance-val'), dailyVal, 9);
    document.getElementById('hero-days-left-val').textContent = `${sum.daysLeft} ${sum.daysLeft === 1 ? 'day' : 'days'}`;
  }

  // Welcome Income Prompt Banner
  const banner = document.getElementById('first-income-banner');
  if (banner) {
    banner.classList.toggle('hidden', sum.totalIncome !== 0);
  }

  renderRecentActivityList();
  renderWhereItWentPreview(sum);
}

function setBalanceMode(mode) {
  if (state.balanceMode === mode) return;
  state.balanceMode = mode;
  localStorage.setItem('cashflow_balance_mode', state.balanceMode);
  renderBalanceView();
}
window.setBalanceMode = setBalanceMode;

function toggleBalanceMode(event) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }
  setBalanceMode(state.balanceMode === 'month' ? 'total' : 'month');
}
window.toggleBalanceMode = toggleBalanceMode;

function renderRecentActivityList() {
  const container = document.getElementById('recent-activity-list');
  const hintEl = document.getElementById('recent-activity-hint');
  if (!container) return;

  if (!state.transactions || state.transactions.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 18px 0; color: var(--text-dim); font-size: 0.85rem;">
        No activity yet for this month. Tap <b>+</b> below to add.
      </div>
    `;
    if (hintEl) hintEl.style.display = 'none';
    return;
  }

  if (hintEl) hintEl.style.display = '';
  const topRecent = state.transactions.slice(0, 3);
  container.innerHTML = topRecent.map(t => {
    const isIncome = t.type === 'income';
    const icon = getCategoryIcon(t.type, t.category);
    const title = t.notes || t.category;
    const sub = `${t.category} · ${formatDateDisplay(t.date)}`;
    const amountStr = `${isIncome ? '+' : '−'}${formatRupees(t.amount)}`;

    return `
      <div class="swipe-wrap">
        <button type="button" class="swipe-del-btn" data-swipe-del="${t._id}">Delete</button>
        <div class="swipe-row-inner" data-swipe-id="${t._id}">
          <div class="activity-item-left">
            <div class="activity-icon-bubble">${icon}</div>
            <div class="activity-item-info">
              <span class="activity-item-title">${escapeHtml(title)}</span>
              <span class="activity-item-sub">${escapeHtml(sub)}</span>
            </div>
          </div>
          <span class="activity-item-amount ${isIncome ? 'income' : 'expense'}">${amountStr}</span>
        </div>
      </div>
    `;
  }).join('');
}

function renderWhereItWentPreview(sum) {
  const container = document.getElementById('where-it-went-preview');
  if (!container) return;

  const expenses = sum.categoryTotals?.expense || {};
  const entries = Object.entries(expenses).sort((a, b) => b[1] - a[1]).slice(0, 3);

  if (entries.length === 0) {
    container.innerHTML = `
      <div style="color: var(--text-dim); font-size: 0.82rem; padding: 4px 0;">
        No spendings recorded yet.
      </div>
    `;
    return;
  }

  const totalExp = sum.totalExpense || 1;
  const barColors = ['#6fa0ff', '#8b5cf6', '#5cc46b', '#e0a63c', '#ec4899'];

  container.innerHTML = entries.map(([cat, amt], idx) => {
    const icon = getCategoryIcon('expense', cat);
    const pct = Math.round((amt / totalExp) * 100);
    const color = barColors[idx % barColors.length];
    return `
      <div class="cat">
        <div class="top">
          <div style="display:flex;align-items:center;gap:6px;">
            <span style="display:inline-flex;align-items:center;">${icon}</span>
            <span>${escapeHtml(cat)}</span>
            <span style="color:var(--text-muted);font-size:0.78rem;">${pct}%</span>
          </div>
          <b>${formatRupees(amt)}</b>
        </div>
        <div class="meter"><b style="width:${pct}%;background:${color};"></b></div>
      </div>
    `;
  }).join('');
}

// ========================================================
// 3. RENDER TAB 2: SPENDING (Photo 2 Reference)
// ========================================================

function renderSpendingView() {
  const monthLong = getMonthYearFormatted(state.currentMonth, 'long').toUpperCase();
  document.getElementById('spending-header-tag').textContent = `TOTAL SPENT · ${monthLong}`;

  const expenseTxList = state.transactions.filter(t => t.type === 'expense');

  // Render Filter Chips with counts
  renderSpendingCategoryChips(expenseTxList);

  // Filter & update live total + day totals
  renderGroupedSpendingList(expenseTxList);
}

function renderSpendingCategoryChips(expenseList) {
  const container = document.getElementById('spending-category-chips');
  if (!container) return;

  const counts = {};
  expenseList.forEach(t => {
    counts[t.category] = (counts[t.category] || 0) + 1;
  });

  let html = `
    <button type="button" class="chip-pill ${state.filterCategory === 'all' ? 'active' : ''}" 
            onclick="setTxCategoryFilter('all')">
      All <small style="opacity:0.7;margin-left:3px;">${expenseList.length}</small>
    </button>
  `;

  Object.keys(counts).forEach(cat => {
    const icon = getCategoryIcon('expense', cat);
    const isActive = state.filterCategory === cat;
    const safeArg = escapeHtml(cat).replace(/'/g, "\\'");
    html += `
      <button type="button" class="chip-pill ${isActive ? 'active' : ''}" 
              onclick="setTxCategoryFilter('${safeArg}')">
        ${icon} ${escapeHtml(cat)} <small style="opacity:0.7;margin-left:3px;">${counts[cat]}</small>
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
  const hintEl = document.getElementById('spending-swipe-hint');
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

  // Update Total & Count based on active search + chip filter
  const filteredTotal = filtered.reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
  document.getElementById('spending-total-val').textContent = formatRupees(filteredTotal);
  document.getElementById('spending-entries-count').textContent = `${filtered.length} ${filtered.length === 1 ? 'entry' : 'entries'}`;

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 40px 20px; color: var(--text-dim); font-size: 0.88rem;">
        No spending entries found for this criteria.
      </div>
    `;
    if (hintEl) hintEl.style.display = 'none';
    return;
  }

  if (hintEl) hintEl.style.display = '';

  // Group by Date Heading (outside card)
  const groups = {};
  filtered.forEach(t => {
    const groupKey = getDateGroupTitle(t.date);
    if (!groups[groupKey]) {
      groups[groupKey] = { title: groupKey, items: [], total: 0 };
    }
    groups[groupKey].items.push(t);
    groups[groupKey].total += Number(t.amount) || 0;
  });

  let html = '';
  Object.values(groups).forEach(g => {
    html += `
      <div class="day-group-wrap">
        <div class="day-header-out">
          <span>${g.title}</span>
          <b>${formatRupees(g.total)}</b>
        </div>
        <div class="spending-group-card">
    `;

    g.items.forEach(t => {
      const icon = getCategoryIcon('expense', t.category);
      const title = t.notes || t.category;
      const sub = t.category;

      html += `
        <div class="swipe-wrap">
          <button type="button" class="swipe-del-btn" data-swipe-del="${t._id}">Delete</button>
          <div class="swipe-row-inner" data-swipe-id="${t._id}">
            <div class="activity-item-left">
              <div class="activity-icon-bubble">${icon}</div>
              <div class="activity-item-info">
                <span class="activity-item-title">${escapeHtml(title)}</span>
                <span class="activity-item-sub">${escapeHtml(sub)}</span>
              </div>
            </div>
            <span class="activity-item-amount expense">−${formatRupees(t.amount)}</span>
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

  const incomeTotalBadge = document.getElementById('summary-income-total-badge');
  if (incomeTotalBadge) incomeTotalBadge.textContent = formatRupees(sum.totalIncome);

  renderPieChartCard(sum);
  renderIncomeBreakdownList(sum);
}

function renderPieChartCard(sum) {
  const expenses = sum.categoryTotals?.expense || {};
  const entries = Object.entries(expenses).sort((a, b) => b[1] - a[1]);
  const totalExp = sum.totalExpense || 0;

  const subtitleEl = document.getElementById('chart-white-subtitle');
  if (subtitleEl) {
    subtitleEl.textContent = `${entries.length} ${entries.length === 1 ? 'category' : 'categories'}`;
  }

  const donutSvg = document.getElementById('summary-donut-svg');
  const centerAmt = document.getElementById('donut-center-amt');
  const centerLbl = document.getElementById('donut-center-lbl');
  const listContainer = document.getElementById('summary-category-breakdown-list');
  if (!donutSvg || !listContainer) return;

  if (entries.length === 0 || totalExp === 0) {
    state.selectedDonutIndex = -1;
    donutSvg.innerHTML = `<circle cx="80" cy="80" r="60" stroke="#18201c" />`;
    if (centerAmt) centerAmt.textContent = '₹0';
    if (centerLbl) centerLbl.textContent = 'no expenses';
    listContainer.innerHTML = '<span style="color: var(--text-dim); font-size: 0.85rem; display:block; text-align:center; padding:8px 0;">No expenses recorded</span>';
    return;
  }

  if (state.selectedDonutIndex >= entries.length) {
    state.selectedDonutIndex = -1;
  }

  const sliceColors = ['#6fa0ff', '#8b5cf6', '#5cc46b', '#e0a63c', '#e5566a', '#06b6d4', '#ec4899'];
  const R = 60;
  const C = 2 * Math.PI * R;
  let off = 0;
  let circlesHtml = '';
  let listHtml = '';

  entries.forEach(([cat, amt], idx) => {
    const color = sliceColors[idx % sliceColors.length];
    const len = (amt / totalExp) * C;
    const isSelected = state.selectedDonutIndex === idx;
    const opacity = state.selectedDonutIndex < 0 || isSelected ? 1 : 0.28;
    const strokeW = isSelected ? 30 : 26;
    const dash = Math.max(1, len - (entries.length > 1 ? 2 : 0));

    circlesHtml += `<circle data-donut-idx="${idx}" cx="80" cy="80" r="${R}" stroke="${color}" stroke-dasharray="${dash} ${C - dash}" stroke-dashoffset="${-off}" style="opacity:${opacity};stroke-width:${strokeW};" />`;
    off += len;

    const icon = getCategoryIcon('expense', cat);
    const pct = Math.round((amt / totalExp) * 100);
    const count = state.transactions.filter(t => t.type === 'expense' && t.category === cat).length;
    const catBudget = getCategoryBudget(cat);
    const budgetSub = catBudget > 0 ? ` · Budget ${formatRupees(catBudget)}` : '';

    listHtml += `
      <button type="button" class="summary-cat-row ${isSelected ? 'on' : ''}" data-donut-idx="${idx}">
        <div class="summary-cat-top">
          <span class="summary-cat-dot" style="background:${color};"></span>
          <div class="summary-cat-ico">${icon}</div>
          <div class="summary-cat-info">
            <b>${escapeHtml(cat)}</b>
            <span>${count} ${count === 1 ? 'entry' : 'entries'}${budgetSub}</span>
          </div>
          <div class="summary-cat-amt">
            <b>${formatRupees(amt)}</b>
            <span>${pct}%</span>
          </div>
        </div>
        <div class="summary-cat-meter"><b style="width:${pct}%;background:${color};"></b></div>
      </button>
    `;
  });

  donutSvg.innerHTML = circlesHtml;
  listContainer.innerHTML = listHtml;

  const picked = state.selectedDonutIndex >= 0 ? entries[state.selectedDonutIndex] : null;
  if (centerAmt) centerAmt.textContent = formatRupees(picked ? picked[1] : totalExp);
  if (centerLbl) centerLbl.textContent = picked ? picked[0] : 'spent in total';
}

function renderCategoryBreakdownList() {
  // Merged into renderPieChartCard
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

function getMonthPacePct() {
  const curMonth = getCurrentMonthStr();
  if (state.currentMonth < curMonth) return 100;
  if (state.currentMonth > curMonth) return 0;
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  return Math.min(100, Math.max(1, Math.round((now.getDate() / daysInMonth) * 100)));
}

function renderBudgetsView() {
  const headerTag = document.getElementById('budgets-header-tag');
  const totalValEl = document.getElementById('budgets-total-val');
  const progressFillEl = document.getElementById('budgets-progress-fill');
  const spentSummaryEl = document.getElementById('budgets-spent-summary-text');
  const unbudgetedNoteEl = document.getElementById('budgets-unbudgeted-note');
  const paceLegendEl = document.getElementById('budgets-pace-legend');
  const bodyEl = document.getElementById('budgets-body');
  if (!bodyEl) return;

  const monthLong = getMonthYearFormatted(state.currentMonth, 'long').toUpperCase();
  if (headerTag) headerTag.textContent = `MONTHLY BUDGETS · ${monthLong}`;

  const pacePct = getMonthPacePct();
  if (paceLegendEl) {
    paceLegendEl.textContent = `│ marks today’s pace · ${pacePct}% of the month is gone`;
  }

  const expenseCategories = getCategories('expense');

  let totalBudgeted = 0;
  let totalSpentInBudgeted = 0;
  let unbudgetedSpent = 0;

  const rows = expenseCategories.map(cat => {
    const budget = getCategoryBudget(cat.name);
    const spent = getExpenseSpentForCategory(cat.name);
    const pct = budget > 0 ? Math.round((spent / budget) * 100) : 0;
    if (budget > 0) {
      totalBudgeted += budget;
      totalSpentInBudgeted += spent;
    } else if (spent > 0) {
      unbudgetedSpent += spent;
    }
    return { cat, budget, spent, pct };
  });

  const diff = totalSpentInBudgeted - totalBudgeted;
  const isOverallOver = totalBudgeted > 0 && diff > 0;
  const overallPct = totalBudgeted > 0 ? Math.round((totalSpentInBudgeted / totalBudgeted) * 100) : 0;

  if (totalValEl) {
    if (totalBudgeted === 0) {
      totalValEl.textContent = 'No budgets set';
      totalValEl.className = 'hero-balance-amount';
    } else if (isOverallOver) {
      totalValEl.textContent = `Over by ${formatRupees(diff)}`;
      totalValEl.className = 'hero-balance-amount text-danger';
    } else {
      totalValEl.textContent = `${formatRupees(Math.abs(diff))} left`;
      totalValEl.className = 'hero-balance-amount text-emerald';
    }
  }

  if (spentSummaryEl) {
    spentSummaryEl.textContent = `${formatRupees(totalSpentInBudgeted)} spent of ${formatRupees(totalBudgeted)} budgeted · ${overallPct}%`;
  }

  if (progressFillEl) {
    progressFillEl.style.width = `${Math.min(100, overallPct)}%`;
    progressFillEl.style.background = isOverallOver ? 'var(--color-rose)' : 'var(--color-emerald)';
  }

  if (unbudgetedNoteEl) {
    if (unbudgetedSpent > 0) {
      unbudgetedNoteEl.classList.remove('hidden');
      unbudgetedNoteEl.textContent = `Not counted: ${formatRupees(unbudgetedSpent)} spent in categories with no budget.`;
    } else {
      unbudgetedNoteEl.classList.add('hidden');
    }
  }

  const overList = rows.filter(r => r.budget > 0 && r.spent > r.budget).sort((a, b) => b.pct - a.pct);
  const onTrackList = rows.filter(r => r.budget > 0 && r.spent > 0 && r.spent <= r.budget).sort((a, b) => b.pct - a.pct);
  const noBudgetSpentList = rows.filter(r => r.budget === 0 && r.spent > 0).sort((a, b) => b.spent - a.spent);
  const unusedBudgetList = rows.filter(r => r.budget > 0 && r.spent === 0);
  const noBudgetNoneList = rows.filter(r => r.budget === 0 && r.spent === 0);

  const renderCard = ({ cat, budget, spent, pct }) => {
    const iconHtml = getCategoryIcon('expense', cat.name);
    const over = spent > budget;
    const aheadOfPace = !over && pct > pacePct;
    const barColor = over ? 'var(--color-rose)' : (aheadOfPace ? 'var(--color-amber)' : 'var(--color-emerald)');
    const safeArg = escapeHtml(cat.name).replace(/'/g, "\\'");
    const msg = over
      ? `<span class="text-danger">⚠ Over by ${formatRupees(spent - budget)}</span>`
      : `<span class="${aheadOfPace ? '' : 'text-emerald'}" style="${aheadOfPace ? 'color:var(--color-amber);' : ''}">${formatRupees(budget - spent)} left</span>`;

    return `
      <button type="button" class="budget-tap-card ${over ? 'is-over' : ''}" onclick="openBudgetModal('${safeArg}')">
        <div class="budget-tap-hd">
          <div class="activity-icon-bubble">${iconHtml}</div>
          <div class="budget-tap-info">
            <span class="budget-tap-name">${escapeHtml(cat.name)}${cat.isCustom ? '<span class="budget-tag-pill">CUSTOM</span>' : ''}</span>
            <span class="budget-tap-sub">${formatRupees(spent)} / ${formatRupees(budget)}</span>
          </div>
        </div>
        <div class="budget-meter">
          <div class="budget-meter-fill" style="width:${Math.min(100, pct)}%;background:${barColor};"></div>
          <i class="budget-pace-mark" style="left:${pacePct}%;"></i>
        </div>
        <div class="budget-tap-ft">
          ${msg}
          <span>${pct}%</span>
        </div>
      </button>
    `;
  };

  let html = '';
  if (overList.length > 0) {
    html += `<div class="budgets-sec-head"><h2 class="is-over">Over budget · ${overList.length}</h2></div>` + overList.map(renderCard).join('');
  }
  if (onTrackList.length > 0) {
    html += `<div class="budgets-sec-head"><h2>On track · ${onTrackList.length}</h2></div>` + onTrackList.map(renderCard).join('');
  }
  if (noBudgetSpentList.length > 0) {
    html += noBudgetSpentList.map(({ cat, spent }) => {
      const safeArg = escapeHtml(cat.name).replace(/'/g, "\\'");
      return `
        <button type="button" class="budget-tap-card" onclick="openBudgetModal('${safeArg}')">
          <div class="budget-tap-hd">
            <div class="activity-icon-bubble">${getCategoryIcon('expense', cat.name)}</div>
            <div class="budget-tap-info">
              <span class="budget-tap-name">${escapeHtml(cat.name)}<span class="budget-tag-pill amber">NO BUDGET</span></span>
              <span class="budget-tap-sub">${formatRupees(spent)} spent · no limit</span>
            </div>
            <span class="budget-set-pill">Set budget</span>
          </div>
        </button>
      `;
    }).join('');
  }
  if (unusedBudgetList.length > 0) {
    html += `<div class="budgets-sec-head" style="margin-top:14px;"><h2>Not used yet · ${unusedBudgetList.length}</h2></div><div class="budget-mini-list">` +
      unusedBudgetList.map(({ cat, budget }) => {
        const safeArg = escapeHtml(cat.name).replace(/'/g, "\\'");
        return `
          <button type="button" class="budget-mini-row" onclick="openBudgetModal('${safeArg}')">
            <span class="activity-icon-bubble" style="width:32px;height:32px;font-size:1rem;">${getCategoryIcon('expense', cat.name)}</span>
            <span class="budget-mini-name">${escapeHtml(cat.name)}</span>
            <span class="budget-mini-val">${formatRupees(budget)} left</span>
          </button>
        `;
      }).join('') + `</div>`;
  }
  if (noBudgetNoneList.length > 0) {
    html += `<div class="budgets-sec-head"><h2>No budget set</h2></div><div class="budget-none-chips">` +
      noBudgetNoneList.map(({ cat }) => {
        const safeArg = escapeHtml(cat.name).replace(/'/g, "\\'");
        return `<button type="button" class="budget-none-chip" onclick="openBudgetModal('${safeArg}')">${getCategoryIcon('expense', cat.name)} ${escapeHtml(cat.name)} +</button>`;
      }).join('') + `</div>`;
  }

  bodyEl.innerHTML = html;
  renderProfileCustomIncomeCategories();
}

function renderProfileCustomIncomeCategories() {
  const incomeList = document.getElementById('custom-income-cats-list');
  if (!incomeList) return;
  const customIncomeCats = (state.customCategories || []).filter(c => c.type === 'income');
  if (customIncomeCats.length === 0) {
    incomeList.innerHTML = `<span style="color: var(--text-dim); font-size: 0.84rem;">No custom income categories yet.</span>`;
    return;
  }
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
}

async function refreshFromSettings() {
  closeProfileModal();
  await refreshAllData();
}
window.refreshFromSettings = refreshFromSettings;

function openProfileModal() {
  renderProfileCustomIncomeCategories();
  const reportMonth = document.getElementById('settings-report-month');
  if (reportMonth) reportMonth.textContent = `${getMonthYearFormatted(state.currentMonth, 'long')} · CSV`;
  const modal = document.getElementById('profile-modal');
  if (modal) modal.classList.remove('hidden');
}
window.openProfileModal = openProfileModal;

function closeProfileModal() {
  const modal = document.getElementById('profile-modal');
  if (modal) modal.classList.add('hidden');
}
window.closeProfileModal = closeProfileModal;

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

function handleBudgetSubmit(e) {
  e.preventDefault();
  const category = document.getElementById('budget-form-category').value;
  const amount = parseFloat(document.getElementById('budget-form-amount').value);

  if (isNaN(amount) || amount < 0) {
    showToast('Please enter a valid budget amount', 'danger');
    return;
  }

  if (!isModalOpen('budget-modal')) return;
  if (amount === 0) {
    delete state.budgets[category];
    showToast(`${category} budget removed`, 'success');
  } else {
    state.budgets[category] = amount;
    showToast(`${category} budget set to ${formatRupees(amount)}/month`, 'success');
  }
  closeAfterSubmit(closeBudgetModal);
  saveStateToCache();
  renderAllViews();
  queueWrite('budget', 'PUT', '/api/budgets', { category, amount });
}
window.handleBudgetSubmit = handleBudgetSubmit;

function handleRemoveBudget() {
  const category = document.getElementById('budget-form-category').value;
  if (!category || !isModalOpen('budget-modal')) return;
  removeBudgetLocally(category);
  showToast(`${category} budget removed`, 'success');
  closeAfterSubmit(closeBudgetModal);
  saveStateToCache();
  renderAllViews();
  queueWrite('budget', 'DELETE', `/api/budgets/${encodeURIComponent(category)}`);
}

function removeBudgetLocally(category) {
  for (const k of Object.keys(state.budgets)) {
    if (k.toLowerCase() === category.toLowerCase()) delete state.budgets[k];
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

function handleCategorySubmit(e) {
  e.preventDefault();
  const name = document.getElementById('cat-form-name').value.trim();
  const icon = document.getElementById('cat-form-photo').value;
  const budgetVal = document.getElementById('cat-form-budget').value;
  const type = state.categoryModalType;
  if (!isModalOpen('category-modal')) return;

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
    _id: newId(),
    name,
    type,
    icon,
    iconType: 'image'
  };
  if (type === 'expense' && budgetVal && parseFloat(budgetVal) > 0) {
    payload.budget = parseFloat(budgetVal);
  }

  state.customCategories.push({ ...payload });
  if (payload.budget) state.budgets[name] = payload.budget;

  const shouldSelectInTxModal = state.returnToTxModalAfterCatCreate;
  closeAfterSubmit(closeCategoryModal);
  showToast(`Category "${name}" created!`, 'success');
  saveStateToCache();
  renderAllViews();
  queueWrite('category', 'POST', '/api/categories', payload);

  // If opened from Add/Edit Transaction modal, refresh tiles and select the newly created category
  if (shouldSelectInTxModal) {
    setModalType(type, name);
  }
}
window.handleCategorySubmit = handleCategorySubmit;

function deleteCustomCategory(id, name) {
  if (!confirm(`Delete custom category "${name}"? Existing transactions will remain untouched.`)) {
    return;
  }
  state.customCategories = state.customCategories.filter(c => c._id !== id);
  removeBudgetLocally(name);
  showToast(`Category "${name}" deleted`, 'success');
  saveStateToCache();
  renderAllViews();
  queueWrite('category', 'DELETE', `/api/categories/${id}`);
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
  } else if (tabName === 'vault') {
    refreshVaultCards();
  } else if (tabName === 'debts') {
    refreshDebtsData();
  } else {
    renderBalanceView();
  }

  updateFabForTab(tabName);
}
window.switchTab = switchTab;

function updateFabForTab(tabName) {
  const fabWrap = document.getElementById('fab-wrap');
  const fabBtn = document.getElementById('main-fab-btn');
  if (!fabWrap || !fabBtn) return;

  fabWrap.classList.remove('open');
  if (state.fabMorphTimer) {
    clearTimeout(state.fabMorphTimer);
    state.fabMorphTimer = null;
  }

  if (tabName === 'vault-history') {
    fabWrap.classList.add('hidden');
    fabBtn.classList.remove('fab-expanded');
    return;
  }

  fabWrap.classList.remove('hidden');

  if (tabName === 'budgets') {
    fabBtn.classList.add('fab-expanded');
    fabBtn.title = 'Create New Category';
    state.fabMorphTimer = setTimeout(() => {
      fabBtn.classList.remove('fab-expanded');
    }, 3000);
  } else {
    fabBtn.classList.remove('fab-expanded');
    fabBtn.title = tabName === 'balance' ? 'Quick Add' : ({ debts: 'Lend or Borrow', vault: 'New Vault Card' }[tabName] || 'Add Expense');
  }
}

function handleFabClick() {
  if (['balance', 'summary', 'debts'].includes(state.activeTab)) {
    openFabMenu();
  } else if (state.activeTab === 'spending') {
    openAddModal('expense');
  } else if (state.activeTab === 'budgets') {
    openCategoryModal('expense');
  } else if (state.activeTab === 'vault') {
    openVaultCardModal();
  }
}
window.handleFabClick = handleFabClick;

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

function handleTxSubmit(e) {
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

  if (!isModalOpen('tx-modal')) return;

  const type = state.modalType;
  const payload = { type, amount, category, paymentMode, date, notes };
  const before = id ? state.transactions.find(t => t._id === id) : null;
  const after = {
    ...before,
    ...payload,
    _id: id || newId(),
    date: new Date(date || Date.now()).toISOString(),
    createdAt: before ? before.createdAt : new Date().toISOString()
  };

  closeAfterSubmit(closeTxModal);
  changeTransactionLocally(before, after);
  if (id) {
    queueWrite('tx', 'PUT', `/api/transactions/${id}`, payload);
  } else {
    queueWrite('tx', 'POST', '/api/transactions', { ...payload, _id: after._id });
  }

  let message = id ? 'Transaction updated!' : `${type === 'income' ? 'Income' : 'Expense'} of ${formatRupees(amount)} added!`;
  let tone = 'success';

  // Budget alert check for expenses
  const catBudget = type === 'expense' ? getCategoryBudget(category) : 0;
  if (catBudget > 0) {
    const spentNow = getExpenseSpentForCategory(category);
    const pctNow = Math.round((spentNow / catBudget) * 100);
    if (spentNow > catBudget) {
      message = `Saved. ⚠️ ${category} budget exceeded by ${formatRupees(spentNow - catBudget)}!`;
      tone = 'danger';
    } else if (pctNow >= 80) {
      message = `Saved. ⚡ ${category} budget is at ${pctNow}% (${formatRupees(catBudget - spentNow)} left)`;
      tone = 'info';
    }
  }
  showToast(message, tone);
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

function confirmDeleteVaultCard(id, name) {
  state.pendingDeleteId = id;
  state.pendingDeleteKind = 'vaultCard';
  document.getElementById('delete-modal-title').textContent = 'Delete Vault Card';
  document.getElementById('delete-modal-message').textContent =
    `Are you sure you want to delete the "${name}" card and its history? This will not affect your main balance.`;
  document.getElementById('delete-modal').classList.remove('hidden');
}
window.confirmDeleteVaultCard = confirmDeleteVaultCard;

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

function executeDeleteTx() {
  if (!state.pendingDeleteId) return;
  const kind = state.pendingDeleteKind || 'tx';
  const id = state.pendingDeleteId;

  closeAfterSubmit(closeDeleteModal);

  if (kind === 'vaultCard') {
    changeVaultLocally(state.vaultCards.filter(c => c._id !== id));
    queueWrite('vault', 'DELETE', `/api/vault/cards/${id}`);
    showToast('Vault card deleted', 'success');
  } else if (kind === 'vaultEntry') {
    const cardId = state.pendingDeleteCardId;
    const amended = amendVaultHistory(vaultEntriesOf(cardId), id, null);
    if (!amended) return;
    applyVaultHistory(cardId, amended, -1);
    queueWrite('vault', 'DELETE', `/api/vault/cards/${cardId}/history/${id}`);
    showToast('Entry deleted', 'success');
  } else if (kind === 'debt') {
    changeDebtsLocally(state.debtEntries.filter(d => d._id !== id));
    queueWrite('debt', 'DELETE', `/api/debts/${id}`);
    showToast('Debt record deleted', 'success');
  } else {
    changeTransactionLocally(state.transactions.find(t => t._id === id), null);
    queueWrite('tx', 'DELETE', `/api/transactions/${id}`);
    showToast('Transaction deleted', 'success');
  }
}

// ========================================================
// SEPARATE PAGES: SAVINGS VAULT CARDS & LEND/BORROW TRACKER
// ========================================================

function renderHomeLedgerCards() {
  const vaultSub = document.getElementById('home-vault-total-sub');
  const vaultAmt = document.getElementById('home-vault-total-amt');
  const debtsSub = document.getElementById('home-debts-total-sub');
  const ls = state.ledgerSummary || { vaultTotal: 0, vaultCardCount: 0, totalToReceive: 0, totalToPay: 0 };

  if (vaultSub) {
    const cnt = ls.vaultCardCount || 0;
    vaultSub.textContent = cnt > 0 ? `${cnt} ${cnt === 1 ? 'card' : 'cards'}` : 'No cards yet';
  }
  if (vaultAmt) {
    vaultAmt.textContent = formatRupees(ls.vaultTotal || 0);
  }
  if (debtsSub) {
    const toGet = ls.totalToReceive || 0;
    const toPay = ls.totalToPay || 0;
    if (toGet === 0 && toPay === 0) {
      debtsSub.textContent = 'All settled';
    } else {
      debtsSub.innerHTML = `<span class="plus">+${formatRupees(toGet)}</span> / −${formatRupees(toPay)}`;
    }
  }
}

async function refreshVaultCards() {
  renderVaultCardsList(); // what this phone already knows, at once
  try {
    const res = await readUnlessChanged(() => fetch('/api/vault/cards').then(r => r.json()));
    if (res && res.success && Array.isArray(res.data)) changeVaultLocally(res.data);
  } catch (err) {
    console.error('Failed to load vault cards:', err);
  }
}

const vaultIcon = path =>
  `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;

const VAULT_ENTRY_TITLES = {
  open: 'Opening balance',
  add: 'Added',
  withdraw: 'Withdrawn',
  edit: 'Balance edited'
};

// The phone holds only a card's latest entries; the server also sends how many there are
const vaultEntryCount = card => card.historyCount ?? (card.history || []).length;

// Avatar, name and number of entries: the top of a card, here and on the history page
function vaultCardHeading(card) {
  const letter = [...card.name].find(ch => /[\p{L}\p{N}]/u.test(ch)) || '₹';
  const count = vaultEntryCount(card);
  return `
    <span class="vault-avatar" aria-hidden="true">${escapeHtml(letter.toUpperCase())}</span>
    <span class="vault-item-label">
      <b>${escapeHtml(card.name)}</b>
      <small>${count} ${count === 1 ? 'transaction' : 'transactions'}</small>
    </span>
  `;
}

// Tapping the row corrects the entry; tapping its amount shows the balance before it
function vaultHistoryRow(cardId, h) {
  const isOut = h.delta < 0;
  const isEdited = h.amended || (h.kind === 'edit' && h.note);
  return `
    <li class="vault-history-row" onclick="openVaultEntryModal('${cardId}', '', '${h._id}')">
      <button type="button" class="vault-history-open" title="Edit entry">
        <span class="vault-dot ${isOut ? 'is-out' : ''}">${vaultIcon(isOut ? '<path d="M12 19V5M6 11l6-6 6 6"/>' : '<path d="M12 5v14M6 13l6 6 6-6"/>')}</span>
        <span class="vault-item-label">
          <b>${escapeHtml(h.note || VAULT_ENTRY_TITLES[h.kind])}</b>
          <small>${vaultEntryDay(h)}, ${vaultEntryTime(h)}${isEdited ? ' · edited' : ''}</small>
        </span>
      </button>
      <span class="vault-history-value">
        <button type="button" class="vault-delta ${isOut ? 'is-out' : ''}" aria-expanded="${state.shownVaultBefore.has(h._id)}" title="Show balance before" onclick="toggleVaultBefore(event, '${h._id}')">
          <span class="vault-delta-before">${formatRupees(h.before)}</span>${isOut ? '−' : '+'}${formatRupees(Math.abs(h.delta))}
        </button>
        <small>Bal ${formatRupees(roundMoney(h.before + h.delta))}</small>
      </span>
    </li>
  `;
}

function toggleVaultBefore(e, entryId) {
  e.stopPropagation(); // the row behind it opens the edit sheet
  const shown = state.shownVaultBefore;
  if (!shown.delete(entryId)) shown.add(entryId);
  e.currentTarget.setAttribute('aria-expanded', String(shown.has(entryId)));
}
window.toggleVaultBefore = toggleVaultBefore;

const vaultEntryDay = h =>
  new Date(h.at).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    ...(new Date(h.at).getFullYear() !== new Date().getFullYear() && { year: 'numeric' })
  });
const vaultEntryTime = h =>
  new Date(h.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

const VAULT_HISTORY_EMPTY =
  '<li class="vault-history-empty">No history yet. New additions and withdrawals will show here.</li>';

function toggleVaultCard(cardId) {
  state.openVaultCardId = state.openVaultCardId === cardId ? null : cardId;
  document.querySelectorAll('[data-vault-card]').forEach(el => {
    const isOpen = el.dataset.vaultCard === state.openVaultCardId;
    el.classList.toggle('is-open', isOpen);
    el.querySelector('.vault-toggle').setAttribute('aria-expanded', String(isOpen));
  });
}

function openVaultHistory(cardId) {
  const card = state.vaultCards.find(c => c._id === cardId);
  if (!card) return;
  state.vaultHistory = { cardId, entries: card.history || [] };
  renderVaultHistory();
  switchTab('vault-history');
  loadVaultHistory();
}

// If changes are still being saved, this does nothing and runs again once they are
async function loadVaultHistory() {
  const { cardId } = state.vaultHistory;
  try {
    const res = await readUnlessChanged(() => fetch(`/api/vault/cards/${cardId}/history`).then(r => r.json()));
    if (!res || state.vaultHistory.cardId !== cardId) return;
    if (!res.success) throw new Error(res.message);
    state.vaultHistory.entries = res.data;
    renderVaultHistory();
  } catch (err) {
    showToast('Could not load the full history', 'danger');
  }
}
window.openVaultHistory = openVaultHistory;

function renderVaultHistory() {
  const { cardId, entries } = state.vaultHistory;
  const card = state.vaultCards.find(c => c._id === cardId);
  if (!card) return;
  document.getElementById('vault-history-head').innerHTML = vaultCardHeading(card);
  document.getElementById('vault-history-balance').textContent = formatRupees(card.balance);
  document.getElementById('vault-history-list').innerHTML =
    [...entries].reverse().map(h => vaultHistoryRow(cardId, h)).join('') || VAULT_HISTORY_EMPTY;
}

function renderVaultCardsList() {
  const container = document.getElementById('vault-cards-list');
  if (!container) return;

  if (!state.vaultCards || state.vaultCards.length === 0) {
    container.innerHTML = `
      <div class="activity-section-card" style="text-align: center; padding: 32px 16px; color: var(--text-dim); font-size: 0.88rem;">
        No vault cards yet. Tap the <b>+</b> button below to create one (e.g. Umma, Aniyan, Savings).
      </div>
    `;
    return;
  }

  container.innerHTML = state.vaultCards.map(card => {
    const isOpen = state.openVaultCardId === card._id;
    const history = [...(card.history || [])].reverse();
    const safeNameArg = escapeHtml(card.name).replace(/'/g, "\\'");
    return `
      <div class="vault-item-card ${isOpen ? 'is-open' : ''}" data-vault-card="${card._id}">
        <div class="vault-item-top">
          ${vaultCardHeading(card)}
          <button type="button" class="vault-mini-btn" onclick="openEditVaultCardModal('${card._id}')" title="Edit card">${vaultIcon('<path d="M4 20h4L19 9l-4-4L4 16z"/>')}</button>
          <button type="button" class="vault-mini-btn" onclick="confirmDeleteVaultCard('${card._id}', '${safeNameArg}')" title="Delete card">${vaultIcon('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>')}</button>
        </div>

        <div class="vault-item-amount">${formatRupees(card.balance)}</div>

        <div class="vault-item-actions">
          <button type="button" class="vault-act-btn add-btn" onclick="openVaultEntryModal('${card._id}', 'add')">${vaultIcon('<path d="M12 5v14M5 12h14"/>')}Add</button>
          <button type="button" class="vault-act-btn withdraw-btn" onclick="openVaultEntryModal('${card._id}', 'withdraw')">${vaultIcon('<path d="M5 12h14"/>')}Withdraw</button>
        </div>

        <button type="button" class="vault-toggle" aria-expanded="${isOpen}">History ${vaultIcon('<path d="M6 9l6 6 6-6"/>')}</button>

        <div class="vault-history-fold">
          <div>
            <ul class="vault-history-list">${history.slice(0, 5).map(h => vaultHistoryRow(card._id, h)).join('') || VAULT_HISTORY_EMPTY}</ul>
            ${vaultEntryCount(card) > 5 ? `<button type="button" class="vault-history-more" onclick="openVaultHistory('${card._id}')">View more</button>` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// ---- Add / withdraw sheet. With an entryId it corrects that history entry instead.

function vaultEntriesOf(cardId) {
  if (state.activeTab === 'vault-history' && state.vaultHistory.cardId === cardId) {
    return state.vaultHistory.entries;
  }
  return state.vaultCards.find(c => c._id === cardId)?.history || [];
}

function openVaultEntryModal(cardId, action, entryId = null) {
  const card = state.vaultCards.find(c => c._id === cardId);
  const entry = entryId && vaultEntriesOf(cardId).find(h => h._id === entryId);
  if (!card || (entryId && !entry)) return;
  if (entry) action = entry.kind;
  state.vaultEntryForm = { cardId, action, entryId };

  const setsBalance = action === 'edit';
  const isWithdraw = action === 'withdraw';
  document.getElementById('vault-entry-title').textContent =
    entry ? (setsBalance ? 'Edit balance change' : isWithdraw ? 'Edit withdrawal' : 'Edit added amount')
      : `${isWithdraw ? 'Withdraw from' : 'Add to'} ${card.name}`;
  document.getElementById('vault-entry-amount-label').textContent = setsBalance ? 'BALANCE SET TO' : 'AMOUNT';

  const amountInput = document.getElementById('vault-entry-amount');
  amountInput.value = entry ? (setsBalance ? roundMoney(entry.before + entry.delta) : Math.abs(entry.delta)) : '';
  document.getElementById('vault-entry-note').value = entry?.note || '';
  document.getElementById('vault-entry-delete').classList.toggle('hidden', !entry);

  previewVaultEntry();
  document.getElementById('vault-entry-modal').classList.remove('hidden');
  if (!entry) amountInput.focus();
}
window.openVaultEntryModal = openVaultEntryModal;

function closeVaultEntryModal() {
  document.getElementById('vault-entry-modal').classList.add('hidden');
}
window.closeVaultEntryModal = closeVaultEntryModal;

// What the sheet's current values would lead to; amount is null until it is valid
function readVaultEntryForm() {
  const { cardId, action, entryId } = state.vaultEntryForm;
  const card = state.vaultCards.find(c => c._id === cardId);
  const typed = roundMoney(parseFloat(document.getElementById('vault-entry-amount').value));
  const amount = typed > 0 || (typed === 0 && action === 'edit') ? typed : null;
  const note = document.getElementById('vault-entry-note').value.trim();

  let amended = null;
  let balance = card.balance;
  let isTooLow = false;
  if (amount !== null && entryId) {
    amended = amendVaultHistory(vaultEntriesOf(cardId), entryId, { amount, note });
    if (amended) {
      balance = amended.balance;
      isTooLow = amended.lowest < 0;
    }
  } else if (amount !== null) {
    balance = roundMoney(card.balance + (action === 'withdraw' ? -amount : amount));
    isTooLow = balance < 0;
  }
  return { card, action, entryId, amount, note, amended, balance, isTooLow };
}

function previewVaultEntry() {
  const { card, action, entryId, amount, balance, isTooLow } = readVaultEntryForm();
  const now = formatRupees(card.balance);
  document.getElementById('vault-entry-balance').innerHTML = isTooLow
    ? `Balance ${now} <span class="is-low">${entryId ? 'would go below ₹0' : 'is not enough'}</span>`
    : balance === card.balance ? `Balance <b>${now}</b>` : `Balance ${now} → <b>${formatRupees(balance)}</b>`;

  const submit = document.getElementById('vault-entry-submit');
  const isWithdraw = !entryId && action === 'withdraw';
  submit.className = `btn ${isWithdraw ? 'btn-danger' : 'btn-primary'}`;
  submit.textContent = entryId ? 'Save'
    : `${isWithdraw ? '− Withdraw' : '+ Add'}${amount ? ` ${formatRupees(amount)}` : ''}`;
}
window.previewVaultEntry = previewVaultEntry;

function handleVaultEntrySubmit(e) {
  e.preventDefault();
  if (!isModalOpen('vault-entry-modal')) return;
  const { card, action, entryId, amount, note, amended, isTooLow } = readVaultEntryForm();
  if (amount === null) {
    showToast('Please enter a valid amount', 'danger');
    return;
  }
  if (isTooLow) {
    showToast(entryId ? 'This would take the card below ₹0' : `Only ${formatRupees(card.balance)} in ${card.name}`, 'danger');
    return;
  }

  closeAfterSubmit(closeVaultEntryModal);

  if (entryId) {
    if (!amended) return;
    applyVaultHistory(card._id, amended);
    queueWrite('vault', 'PUT', `/api/vault/cards/${card._id}/history/${entryId}`, { amount, note });
    showToast('Entry updated!', 'success');
    return;
  }

  const opId = newId();
  const at = new Date().toISOString();
  changeVaultLocally(state.vaultCards.map(c =>
    c._id === card._id ? withVaultChange(c, action === 'add' ? amount : -amount, action, opId, at, note) : c));
  queueWrite('vault', 'PATCH', `/api/vault/cards/${card._id}/adjust`, { action, amount, opId, at, note });
  showToast(action === 'add' ? `${formatRupees(amount)} added` : `${formatRupees(amount)} withdrawn`, 'success');
}
window.handleVaultEntrySubmit = handleVaultEntrySubmit;

// Show a corrected history (from amendVaultHistory) on the card and on the full page
function applyVaultHistory(cardId, { history, balance }, countChange = 0) {
  if (state.vaultHistory?.cardId === cardId) state.vaultHistory.entries = history;
  changeVaultLocally(state.vaultCards.map(c =>
    c._id === cardId ? { ...c, balance, history: history.slice(-6), historyCount: vaultEntryCount(c) + countChange } : c));
}

function confirmDeleteVaultEntry() {
  const { cardId, entryId } = state.vaultEntryForm;
  const card = state.vaultCards.find(c => c._id === cardId);
  const entries = vaultEntriesOf(cardId);
  const entry = entries.find(h => h._id === entryId);
  const amended = amendVaultHistory(entries, entryId, null);
  if (!card || !amended) return;
  if (amended.lowest < 0) {
    showToast('Cannot delete: the card would go below ₹0', 'danger');
    return;
  }

  closeVaultEntryModal();
  state.pendingDeleteId = entryId;
  state.pendingDeleteKind = 'vaultEntry';
  state.pendingDeleteCardId = cardId;
  document.getElementById('delete-modal-title').textContent = 'Delete Entry';
  document.getElementById('delete-modal-message').textContent =
    `Delete ${entry.delta < 0 ? '−' : '+'} ${formatRupees(Math.abs(entry.delta))} of ${vaultEntryDay(entry)}? ` +
    (amended.balance === card.balance
      ? `The balance of ${card.name} stays ${formatRupees(card.balance)}.`
      : `The balance of ${card.name} will change from ${formatRupees(card.balance)} to ${formatRupees(amended.balance)}.`);
  document.getElementById('delete-modal').classList.remove('hidden');
}
window.confirmDeleteVaultEntry = confirmDeleteVaultEntry;

function withVaultChange(card, delta, kind, opId, at, note) {
  const entry = { _id: opId, before: card.balance, delta: roundMoney(delta), kind, at, ...(note && { note }) };
  return {
    ...card,
    balance: roundMoney(card.balance + delta),
    historyCount: vaultEntryCount(card) + 1,
    history: [...(card.history || []), entry].slice(-6)
  };
}

function openVaultCardModal() {
  document.getElementById('vault-card-form-id').value = '';
  document.getElementById('vault-card-form-name').value = '';
  document.getElementById('vault-card-form-balance').value = '';
  document.getElementById('vault-card-modal-title').textContent = 'New Vault Card';
  document.getElementById('vault-card-submit-btn').textContent = 'Create Card';
  document.getElementById('vault-card-modal').classList.remove('hidden');
  setTimeout(() => document.getElementById('vault-card-form-name').focus(), 120);
}
window.openVaultCardModal = openVaultCardModal;

function openEditVaultCardModal(id) {
  const card = (state.vaultCards || []).find(c => c._id === id);
  if (!card) return;
  document.getElementById('vault-card-form-id').value = card._id;
  document.getElementById('vault-card-form-name').value = card.name;
  document.getElementById('vault-card-form-balance').value = card.balance;
  document.getElementById('vault-card-modal-title').textContent = 'Edit Vault Card';
  document.getElementById('vault-card-submit-btn').textContent = 'Update Card';
  document.getElementById('vault-card-modal').classList.remove('hidden');
}
window.openEditVaultCardModal = openEditVaultCardModal;

function closeVaultCardModal() {
  document.getElementById('vault-card-modal').classList.add('hidden');
}
window.closeVaultCardModal = closeVaultCardModal;

function handleVaultCardSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('vault-card-form-id').value;
  const name = document.getElementById('vault-card-form-name').value.trim();
  const rawBal = document.getElementById('vault-card-form-balance').value;
  const balance = rawBal === '' ? 0 : parseFloat(rawBal);

  if (!name || isNaN(balance) || balance < 0) {
    showToast('Please enter valid name and amount', 'danger');
    return;
  }

  if (!isModalOpen('vault-card-modal')) return;

  const opId = newId();
  const at = new Date().toISOString();
  closeAfterSubmit(closeVaultCardModal);

  if (id) {
    const card = state.vaultCards.find(c => c._id === id);
    if (!card) return;
    const delta = roundMoney(balance - card.balance);
    const changed = delta === 0 ? card : withVaultChange(card, delta, 'edit', opId, at);
    changeVaultLocally(state.vaultCards.map(c => (c._id === id ? { ...changed, name } : c)));
    queueWrite('vault', 'PUT', `/api/vault/cards/${id}`, delta === 0 ? { name } : { name, balance, opId, at });
  } else {
    const card = { _id: newId(), name, balance: roundMoney(balance), history: [] };
    if (balance > 0) card.history.push({ _id: opId, before: 0, delta: card.balance, kind: 'open', at });
    changeVaultLocally([card, ...state.vaultCards]);
    queueWrite('vault', 'POST', '/api/vault/cards', { _id: card._id, name, balance: card.balance, opId, at });
  }
  showToast(id ? 'Card updated!' : 'Card created!', 'success');
}
window.handleVaultCardSubmit = handleVaultCardSubmit;

async function refreshDebtsData() {
  updateLedgerTotals();
  renderDebtsPanel(); // what this phone already knows, at once
  try {
    const res = await readUnlessChanged(() => fetch('/api/debts').then(r => r.json()));
    if (res && res.success && res.data) changeDebtsLocally(res.data.entries || []);
  } catch (err) {
    console.error('Failed to load debts:', err);
  }
}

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
      (state.debtFilter === 'pending' && txt === 'pending') ||
      (state.debtFilter === 'lent' && txt === 'lend') ||
      (state.debtFilter === 'borrowed' && txt === 'borrow') ||
      (state.debtFilter === 'settled' && txt === 'settled');
    btn.classList.toggle('active', match);
  });

  // Settled records show only under Settled
  const filtered = (state.debtEntries || []).filter(d => {
    if (state.debtFilter === 'settled') return d.status === 'settled';
    return d.status === 'pending' && (state.debtFilter === 'pending' || d.type === state.debtFilter);
  });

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
    const badgeClass = isSettled ? 'settled' : d.type;
    const badgeText = isSettled ? 'Settled' : (isLent ? 'To Receive' : 'To Pay');
    const subText = [formatDateDisplay(d.date), d.notes].filter(Boolean).join(' · ');
    const arrow = isLent
      ? '<line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/>'
      : '<line x1="17" y1="7" x2="7" y2="17"/><polyline points="17 17 7 17 7 7"/>';

    return `
      <div class="swipe-wrap">
        <button type="button" class="swipe-del-btn" data-swipe-del="${d._id}">Delete</button>
        <div class="swipe-row-inner debt-row ${d.type} ${isSettled ? 'is-settled' : ''}" data-swipe-id="${d._id}">
          <div class="debt-row-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">${arrow}</svg>
          </div>
          <div class="debt-row-info">
            <span class="debt-row-name">${escapeHtml(d.personName)}</span>
            <div class="debt-row-meta">
              <span class="debt-status-badge ${badgeClass}">${badgeText}</span>
              <span class="debt-row-sub">${escapeHtml(subText)}</span>
            </div>
          </div>
          <span class="debt-row-amount">${formatRupees(d.amount)}</span>
          <button type="button" class="debt-settle-btn" data-debt-settle="${d._id}" data-next-status="${isSettled ? 'pending' : 'settled'}" aria-label="${isSettled ? 'Mark as pending' : 'Mark as settled'}">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
          </button>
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
      : (type === 'lent' ? 'Lend' : 'Borrow');
  }
  if (submitBtn) {
    submitBtn.textContent = editing ? 'Update Record' : 'Save Record';
  }
}
window.setDebtModalType = setDebtModalType;

function handleDebtSubmit(e) {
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

  if (!isModalOpen('debt-modal')) return;

  const payload = { type: state.debtModalType, personName, amount, date, notes };
  const before = id ? state.debtEntries.find(d => d._id === id) : null;
  const entry = {
    status: 'pending',
    createdAt: new Date().toISOString(),
    ...before,
    ...payload,
    _id: id || newId(),
    date: new Date(date || Date.now()).toISOString()
  };

  closeAfterSubmit(closeDebtModal);
  if (!id && state.debtFilter !== payload.type) state.debtFilter = 'pending'; // so the new record is in view
  changeDebtsLocally([...state.debtEntries.filter(d => d._id !== entry._id), entry]);
  if (id) {
    queueWrite('debt', 'PUT', `/api/debts/${id}`, payload);
  } else {
    queueWrite('debt', 'POST', '/api/debts', { ...payload, _id: entry._id });
  }
  showToast(id ? 'Record updated!' : 'Record saved!', 'success');
}
window.handleDebtSubmit = handleDebtSubmit;

function toggleDebtStatus(id, nextStatus) {
  changeDebtsLocally(state.debtEntries.map(d => (d._id === id ? { ...d, status: nextStatus } : d)));
  queueWrite('debt', 'PUT', `/api/debts/${id}`, { status: nextStatus });
  showToast(nextStatus === 'settled' ? 'Marked as settled!' : 'Reopened as pending', 'success');
}
window.toggleDebtStatus = toggleDebtStatus;

// Floating Action Button (2-Card Bottom Sheet)
function openFabMenu() {
  const menu = document.getElementById('fab-menu');
  const isDebts = state.activeTab === 'debts';
  document.getElementById('fab-options-tx').classList.toggle('hidden', isDebts);
  document.getElementById('fab-options-debt').classList.toggle('hidden', !isDebts);
  if (menu) menu.classList.remove('hidden');
}
window.openFabMenu = openFabMenu;

function closeFabMenu() {
  const menu = document.getElementById('fab-menu');
  if (menu) menu.classList.add('hidden');
}
window.closeFabMenu = closeFabMenu;

// Light / Dark Theme Controller
const systemLightQuery = window.matchMedia('(prefers-color-scheme: light)');

function getThemePreference() {
  const saved = localStorage.getItem('cashflow_theme');
  return ['system', 'light', 'dark'].includes(saved) ? saved : 'dark';
}

function initTheme() {
  const pref = getThemePreference();
  const isLight = pref === 'light' || (pref === 'system' && systemLightQuery.matches);
  document.documentElement.setAttribute('data-theme', isLight ? 'light' : 'dark');
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  const lightBar = document.body.classList.contains('app-loading') ? '#ffffff' : '#f2f5f3';
  if (metaTheme) metaTheme.setAttribute('content', isLight ? lightBar : '#0b0d0c');
  document.querySelectorAll('[data-theme-option]').forEach(btn => {
    btn.setAttribute('aria-checked', String(btn.dataset.themeOption === pref));
  });
}

// pref: 'system' | 'light' | 'dark'
function setThemePreference(pref) {
  localStorage.setItem('cashflow_theme', pref);
  // Read by the server's /manifest.json route (Android's bottom system bar color)
  document.cookie = `cashflow_theme=${pref}; path=/; max-age=31536000; SameSite=Lax`;
  initTheme();
}
window.setThemePreference = setThemePreference;

// Follow the phone live while "System" is selected
systemLightQuery.addEventListener('change', () => {
  if (getThemePreference() === 'system') initTheme();
});

function toggleTheme() {
  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  setThemePreference(isLight ? 'dark' : 'light');
}
window.toggleTheme = toggleTheme;

// Swipe-Left-to-Delete + Clean Tap-to-Edit Delegation (ignores scroll & long-hold)
function initSwipeLists() {
  let activeRow = null;
  let openRow = null;
  let startX = 0;
  let startY = 0;
  let startScrollY = 0;
  let startTime = 0;
  let deltaX = 0;
  let swipeMode = false; // true only when user intentionally drags horizontally
  let cancelled = false;

  const onPointerDown = (ev) => {
    const row = ev.target.closest('.swipe-row-inner');
    if (!row || ev.target.closest('.debt-settle-btn')) return;
    if (openRow && openRow !== row) {
      openRow.style.transform = '';
      openRow = null;
    }
    activeRow = row;
    startX = ev.clientX;
    startY = ev.clientY;
    startScrollY = window.scrollY;
    startTime = Date.now();
    deltaX = 0;
    swipeMode = false;
    cancelled = false;
  };

  const onPointerMove = (ev) => {
    if (!activeRow || cancelled) return;
    const dx = ev.clientX - startX;
    const dy = ev.clientY - startY;

    // If user is scrolling vertically, abort swipe/tap immediately
    if (!swipeMode && (Math.abs(dy) > 8 || Math.abs(window.scrollY - startScrollY) > 4)) {
      cancelled = true;
      activeRow.classList.remove('dragging');
      activeRow = null;
      return;
    }

    // Start horizontal swipe only when horizontal movement clearly leads
    if (!swipeMode && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      swipeMode = true;
      activeRow.classList.add('dragging');
      try { activeRow.setPointerCapture(ev.pointerId); } catch (_) {}
    }

    if (swipeMode) {
      const baseOffset = activeRow === openRow ? -88 : 0;
      deltaX = Math.min(0, Math.max(-88, dx + baseOffset));
      activeRow.style.transform = `translateX(${deltaX}px)`;
    }
  };

  const onPointerUp = (ev) => {
    if (!activeRow) return;
    const row = activeRow;
    activeRow = null;
    row.classList.remove('dragging');

    if (cancelled) return;

    if (swipeMode) {
      if (deltaX < -44) {
        row.style.transform = 'translateX(-88px)';
        openRow = row;
      } else {
        row.style.transform = '';
        if (openRow === row) openRow = null;
      }
      return;
    }

    if (openRow === row) {
      row.style.transform = '';
      openRow = null;
      return;
    }

    // Clean quick tap only: no scroll, no drag, no long-hold (>= 350ms)
    const elapsed = Date.now() - startTime;
    const distX = Math.abs(ev.clientX - startX);
    const distY = Math.abs(ev.clientY - startY);
    const scrollDelta = Math.abs(window.scrollY - startScrollY);

    if (elapsed < 350 && distX < 8 && distY < 8 && scrollDelta < 5) {
      const txId = row.dataset.swipeId;
      if (txId && row.classList.contains('debt-row')) openEditDebtModal(txId);
      else if (txId) openEditModal(txId);
    }
  };

  const onPointerCancel = () => {
    if (activeRow) {
      activeRow.classList.remove('dragging');
      activeRow.style.transform = activeRow === openRow ? 'translateX(-88px)' : '';
      activeRow = null;
    }
    cancelled = true;
  };

  ['recent-activity-list', 'spending-grouped-list', 'debts-entries-list'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup', onPointerUp);
    el.addEventListener('pointercancel', onPointerCancel);
    el.addEventListener('click', (ev) => {
      const delBtn = ev.target.closest('.swipe-del-btn');
      if (delBtn && delBtn.dataset.swipeDel) {
        if (id === 'debts-entries-list') confirmDeleteDebt(delBtn.dataset.swipeDel);
        else confirmDeleteTx(delBtn.dataset.swipeDel);
      }
      const settleBtn = ev.target.closest('[data-debt-settle]');
      if (settleBtn) toggleDebtStatus(settleBtn.dataset.debtSettle, settleBtn.dataset.nextStatus);
    });
  });

  // Amount boxes take digits and one decimal point only ("1,000" becomes 1000).
  // Capture phase, so the box is clean before its own handler reads it.
  document.addEventListener('input', (ev) => {
    const box = ev.target;
    if (box.inputMode !== 'decimal') return;
    const clean = box.value.replace(/[^\d.]/g, '').replace(/^(\d*\.\d*).*$/, '$1');
    if (clean !== box.value) box.value = clean;
  }, true);

  // Tap a vault card (but not its buttons or form) to unfold its history
  document.getElementById('vault-cards-list').addEventListener('click', (ev) => {
    const card = ev.target.closest('[data-vault-card]');
    if (!card) return;
    const control = ev.target.closest('button, form, .vault-history-fold');
    if (!control || control.classList.contains('vault-toggle')) toggleVaultCard(card.dataset.vaultCard);
  });

  // Summary Donut & Row Tap Highlight
  const handleDonutPick = (ev) => {
    const target = ev.target.closest('[data-donut-idx]');
    if (!target) return;
    const idx = parseInt(target.dataset.donutIdx, 10);
    state.selectedDonutIndex = state.selectedDonutIndex === idx ? -1 : idx;
    if (state.summary) renderPieChartCard(state.summary);
  };
  const donutSvg = document.getElementById('summary-donut-svg');
  const donutList = document.getElementById('summary-category-breakdown-list');
  if (donutSvg) donutSvg.addEventListener('click', handleDonutPick);
  if (donutList) donutList.addEventListener('click', handleDonutPick);
}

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

  // Splash is pure white in light mode; restore the header's status bar color
  initTheme();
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
      closeVaultCardModal();
      closeDebtModal();
      closeProfileModal();
    }
  });

  initTheme();
  initSwipeLists();
  updateFabForTab(state.activeTab);

  flushOutbox(); // send anything left from last time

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
    // With saved data on this phone, open at once and update in the background
    const hasSavedData = localStorage.getItem(`cashflow_summary_${state.currentMonth}`) !== null;
    const loading = refreshAllData();
    if (!hasSavedData) await loading;
  } catch (err) {
    console.error('Initial load error:', err);
  } finally {
    clearTimeout(slowServerTimer);
    const elapsed = Date.now() - loadStart;
    const remaining = Math.max(0, minDisplayMs - elapsed);
    setTimeout(hideAppLoader, remaining);
  }
});
