const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const Transaction = require('./models/Transaction');
const Category = require('./models/Category');
const Budget = require('./models/Budget');
const VaultEntry = require('./models/VaultEntry');
const VaultCard = require('./models/VaultCard');
const DebtEntry = require('./models/DebtEntry');
const { amendVaultHistory } = require('./public/js/vault-history');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/moneymanager';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// PWA manifest in the user's chosen theme. Android paints an installed app's bottom
// system bar from the manifest, and re-reads it only when Chrome updates the app.
const baseManifest = require('./public/manifest.json');
app.get('/manifest.json', (req, res) => {
  const pref = /(?:^|;\s*)cashflow_theme=(system|light|dark)(?:;|$)/.exec(req.headers.cookie || '')?.[1];
  const manifest = { ...baseManifest };
  if (pref === 'dark') {
    manifest.theme_color = manifest.background_color = '#0a0e0c';
  } else if (pref === 'system') {
    // Without a theme_color, Chrome uses the phone's own light/dark bar
    delete manifest.theme_color;
  }
  res.set({ 'Cache-Control': 'no-cache', Vary: 'Cookie' });
  res.type('application/manifest+json').send(JSON.stringify(manifest));
});

// Serve static frontend files from 'public'
app.use(express.static(path.join(__dirname, 'public')));

// Database Connection with Auto-reconnect
let isDbConnected = false;
mongoose.connect(MONGODB_URI)
  .then(() => {
    isDbConnected = true;
    console.log('✅ Connected to MongoDB successfully!');
  })
  .catch((err) => {
    console.error('❌ MongoDB Connection Error:', err.message);
    isDbConnected = false;
  });

mongoose.connection.on('disconnected', () => {
  isDbConnected = false;
  console.warn('⚠️ MongoDB disconnected.');
});

mongoose.connection.on('reconnected', () => {
  isDbConnected = true;
  console.log('✅ MongoDB reconnected.');
});

// Helper: Format Date to YYYY-MM
function getMonthYearStr(date) {
  const d = date ? new Date(date) : new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${year}-${month}`;
}

// Records are created with an id made on the phone, so a repeated request
// (double tap, retry after a lost connection) never saves the same thing twice.
function clientId(value) {
  return typeof value === 'string' && /^[0-9a-f]{24}$/i.test(value) ? { _id: value } : {};
}

async function saveOnce(doc) {
  try {
    return await doc.save();
  } catch (error) {
    const existing = error.code === 11000 ? await doc.constructor.findById(doc._id) : null;
    if (existing) return existing;
    throw error;
  }
}

function clientTime(value) {
  const d = value ? new Date(value) : new Date();
  return isNaN(d) ? new Date() : d;
}

// ==========================================
// API ROUTES
// ==========================================

// 1. Health & Status
app.get('/api/status', (req, res) => {
  res.json({
    status: 'ok',
    databaseConnected: isDbConnected,
    timestamp: new Date().toISOString(),
    serverTime: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
  });
});

// 2. Get Transactions (with filtering)
app.get('/api/transactions', async (req, res) => {
  try {
    const { month, type, category, search, limit = 100 } = req.query;
    const filter = {};

    if (month && month !== 'all') {
      filter.monthYear = month;
    }
    if (type && ['income', 'expense'].includes(type)) {
      filter.type = type;
    }
    if (category && category !== 'all') {
      filter.category = category;
    }
    if (search && search.trim()) {
      filter.$or = [
        { notes: { $regex: search.trim(), $options: 'i' } },
        { category: { $regex: search.trim(), $options: 'i' } },
        { paymentMode: { $regex: search.trim(), $options: 'i' } }
      ];
    }

    const transactions = await Transaction.find(filter)
      .sort({ date: -1, createdAt: -1 })
      .limit(parseInt(limit, 10))
      .lean();

    res.json({
      success: true,
      count: transactions.length,
      data: transactions
    });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch transactions', error: error.message });
  }
});

// 3. Create Transaction
app.post('/api/transactions', async (req, res) => {
  try {
    let { type, amount, category, paymentMode, date, notes } = req.body;

    if (!type || !['income', 'expense'].includes(type)) {
      return res.status(400).json({ success: false, message: 'Type must be either "income" or "expense"' });
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be a positive number' });
    }

    if (!category || !category.trim()) {
      return res.status(400).json({ success: false, message: 'Category is required' });
    }

    const txDate = date ? new Date(date) : new Date();
    const monthYear = getMonthYearStr(txDate);

    const transaction = new Transaction({
      ...clientId(req.body._id),
      type,
      amount: numAmount,
      category: category.trim(),
      paymentMode: paymentMode || 'UPI',
      date: txDate,
      notes: notes ? notes.trim() : '',
      monthYear
    });

    const saved = await saveOnce(transaction);
    res.status(201).json({ success: true, data: saved });
  } catch (error) {
    console.error('Error creating transaction:', error);
    res.status(500).json({ success: false, message: 'Failed to create transaction', error: error.message });
  }
});

// 4. Update Transaction
app.put('/api/transactions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { type, amount, category, paymentMode, date, notes } = req.body;

    const updateData = {};
    if (type && ['income', 'expense'].includes(type)) updateData.type = type;
    if (amount !== undefined) {
      const numAmount = parseFloat(amount);
      if (isNaN(numAmount) || numAmount <= 0) {
        return res.status(400).json({ success: false, message: 'Amount must be a positive number' });
      }
      updateData.amount = numAmount;
    }
    if (category) updateData.category = category.trim();
    if (paymentMode) updateData.paymentMode = paymentMode;
    if (notes !== undefined) updateData.notes = notes.trim();
    if (date) {
      const txDate = new Date(date);
      updateData.date = txDate;
      updateData.monthYear = getMonthYearStr(txDate);
    }

    const updated = await Transaction.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    res.json({ success: true, data: updated });
  } catch (error) {
    console.error('Error updating transaction:', error);
    res.status(500).json({ success: false, message: 'Failed to update transaction', error: error.message });
  }
});

// 5. Delete Transaction
app.delete('/api/transactions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Transaction.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }
    res.json({ success: true, message: 'Transaction deleted successfully', data: deleted });
  } catch (error) {
    console.error('Error deleting transaction:', error);
    res.status(500).json({ success: false, message: 'Failed to delete transaction', error: error.message });
  }
});

// Helper: Build summary + transactions in parallel (single fast round-trip)
async function buildMonthDashboard(requestedMonth) {
  const currentMonth = getMonthYearStr();
  const targetMonth = requestedMonth || currentMonth;
  const matchStage = targetMonth === 'all' ? {} : { monthYear: targetMonth };

  const prevPipeline = targetMonth === 'all'
    ? [{ $match: { _id: null } }]
    : [
        { $match: { monthYear: { $lt: targetMonth } } },
        {
          $group: {
            _id: null,
            totalIncome: { $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] } },
            totalExpense: { $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] } }
          }
        }
      ];

  const [transactions, aggResult, distinctMonthsRaw, customCategories, budgetDocs, vaultAgg, debtAgg] = await Promise.all([
    Transaction.find(matchStage).sort({ date: -1, createdAt: -1 }).lean(),
    Transaction.aggregate([
      {
        $facet: {
          prev: prevPipeline,
          allTime: [
            {
              $group: {
                _id: null,
                totalIncome: { $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] } },
                totalExpense: { $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] } }
              }
            }
          ]
        }
      }
    ]),
    Transaction.distinct('monthYear'),
    Category.find().sort({ createdAt: 1 }).lean(),
    Budget.find({ monthYear: 'default' }).lean(),
    VaultCard.aggregate([
      {
        $group: {
          _id: null,
          vaultTotal: { $sum: '$balance' },
          vaultCardCount: { $sum: 1 }
        }
      }
    ]),
    DebtEntry.aggregate([
      { $match: { status: 'pending' } },
      {
        $group: {
          _id: null,
          totalToReceive: { $sum: { $cond: [{ $eq: ['$type', 'lent'] }, '$amount', 0] } },
          totalToPay: { $sum: { $cond: [{ $eq: ['$type', 'borrowed'] }, '$amount', 0] } }
        }
      }
    ])
  ]);

  let totalIncome = 0;
  let totalExpense = 0;
  const categoryTotals = { income: {}, expense: {} };
  const paymentModeTotals = {};
  const dailySpend = {};

  for (const t of transactions) {
    const amt = Number(t.amount) || 0;
    if (t.type === 'income') {
      totalIncome += amt;
      categoryTotals.income[t.category] = (categoryTotals.income[t.category] || 0) + amt;
    } else if (t.type === 'expense') {
      totalExpense += amt;
      categoryTotals.expense[t.category] = (categoryTotals.expense[t.category] || 0) + amt;
      const dayStr = new Date(t.date).toISOString().slice(0, 10);
      dailySpend[dayStr] = (dailySpend[dayStr] || 0) + amt;
    }
    paymentModeTotals[t.paymentMode] = (paymentModeTotals[t.paymentMode] || 0) + amt;
  }

  const balance = totalIncome - totalExpense;
  const spentPercentage = totalIncome > 0 ? Math.min(Math.round((totalExpense / totalIncome) * 100), 100) : 0;
  const remainingPercentage = totalIncome > 0 ? Math.max(Math.round((balance / totalIncome) * 100), 0) : 0;

  const facet = aggResult[0] || { prev: [], allTime: [] };
  const prevRow = facet.prev[0];
  const previousIncome = prevRow ? (prevRow.totalIncome || 0) : 0;
  const previousExpense = prevRow ? (prevRow.totalExpense || 0) : 0;
  const previousBalance = previousIncome - previousExpense;
  const cumulativeBalance = previousBalance + balance;

  const allTimeRow = facet.allTime[0];
  const allTimeIncome = allTimeRow ? (allTimeRow.totalIncome || 0) : 0;
  const allTimeExpense = allTimeRow ? (allTimeRow.totalExpense || 0) : 0;
  const allTimeBalance = allTimeIncome - allTimeExpense;

  const now = new Date();
  let daysInMonth = 30;
  let daysLeft = 0;
  let safeDailyAllowance = 0;
  if (targetMonth !== 'all' && targetMonth.includes('-')) {
    const [yStr, mStr] = targetMonth.split('-');
    daysInMonth = new Date(parseInt(yStr, 10), parseInt(mStr, 10), 0).getDate();
    if (targetMonth === currentMonth) {
      daysLeft = Math.max(1, daysInMonth - now.getDate() + 1);
      if (balance > 0) {
        safeDailyAllowance = Math.round(balance / daysLeft);
      }
    }
  }

  const distinctMonths = Array.isArray(distinctMonthsRaw) ? [...distinctMonthsRaw] : [];
  if (!distinctMonths.includes(currentMonth)) {
    distinctMonths.push(currentMonth);
  }
  distinctMonths.sort().reverse();

  const budgetsMap = {};
  for (const b of budgetDocs) {
    if (b.amount > 0) {
      budgetsMap[b.category] = b.amount;
    }
  }

  const vRow = vaultAgg[0] || { vaultTotal: 0, vaultCardCount: 0 };
  const dRow = debtAgg[0] || { totalToReceive: 0, totalToPay: 0 };
  const ledgerSummary = {
    vaultTotal: vRow.vaultTotal || 0,
    vaultCardCount: vRow.vaultCardCount || 0,
    totalToReceive: dRow.totalToReceive || 0,
    totalToPay: dRow.totalToPay || 0
  };

  return {
    summary: {
      month: targetMonth,
      isCurrentMonth: targetMonth === currentMonth,
      totalIncome,
      totalExpense,
      balance,
      previousIncome,
      previousExpense,
      previousBalance,
      cumulativeBalance,
      allTimeIncome,
      allTimeExpense,
      allTimeBalance,
      spentPercentage,
      remainingPercentage,
      daysInMonth,
      daysLeft,
      safeDailyAllowance,
      categoryTotals,
      paymentModeTotals,
      dailySpend,
      transactionCount: transactions.length,
      availableMonths: distinctMonths
    },
    transactions: transactions.slice(0, 200),
    categories: customCategories,
    budgets: budgetsMap,
    ledgerSummary
  };
}

// 6a. Fast Combined Dashboard Endpoint (Summary + Transactions in 1 request)
app.get('/api/dashboard', async (req, res) => {
  try {
    const data = await buildMonthDashboard(req.query.month);
    res.json({ success: true, data });
  } catch (error) {
    console.error('Error generating dashboard:', error);
    res.status(500).json({ success: false, message: 'Failed to load dashboard', error: error.message });
  }
});

// 6. Summary & Analytics (Key Requirement: Monthly Balance, Realtime Deduction)
app.get('/api/summary', async (req, res) => {
  try {
    const { summary } = await buildMonthDashboard(req.query.month);
    res.json({ success: true, data: summary });
  } catch (error) {
    console.error('Error generating summary:', error);
    res.status(500).json({ success: false, message: 'Failed to generate summary', error: error.message });
  }
});

// 7. Get Available Months list
app.get('/api/months', async (req, res) => {
  try {
    const currentMonth = getMonthYearStr();
    const months = await Transaction.distinct('monthYear');
    if (!months.includes(currentMonth)) {
      months.push(currentMonth);
    }
    months.sort().reverse();
    res.json({ success: true, months });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch months', error: error.message });
  }
});

// 8. Export Transactions to CSV
app.get('/api/export/csv', async (req, res) => {
  try {
    const { month } = req.query;
    const filter = month && month !== 'all' ? { monthYear: month } : {};
    const transactions = await Transaction.find(filter).sort({ date: -1 });

    let csv = 'ID,Date,Type,Category,Amount(INR),PaymentMode,Notes,MonthYear\n';
    transactions.forEach(t => {
      const dStr = new Date(t.date).toISOString().slice(0, 10);
      const safeNotes = `"${(t.notes || '').replace(/"/g, '""')}"`;
      csv += `${t._id},${dStr},${t.type},${t.category},${t.amount},${t.paymentMode},${safeNotes},${t.monthYear}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=money-manager-${month || 'all'}.csv`);
    res.status(200).send(csv);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Export failed', error: error.message });
  }
});

// 9. Seed Sample Starter Data (Useful for instant evaluation)
app.post('/api/seed', async (req, res) => {
  try {
    const currentMonth = getMonthYearStr();
    const count = await Transaction.countDocuments();
    if (count > 0 && !req.query.force) {
      return res.json({ success: true, message: 'Database already has data. Add ?force=true to overwrite.' });
    }

    if (req.query.force) {
      await Transaction.deleteMany({});
    }

    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    const sampleData = [
      {
        type: 'income',
        amount: 6200,
        category: 'Salary',
        paymentMode: 'Bank Transfer',
        date: yesterday,
        notes: 'October salary'
      },
      {
        type: 'expense',
        amount: 300,
        category: 'Transport',
        paymentMode: 'UPI',
        date: yesterday,
        notes: 'Transport'
      },
      {
        type: 'expense',
        amount: 200,
        category: 'Something else',
        paymentMode: 'UPI',
        date: yesterday,
        notes: 'Hadya'
      }
    ];

    for (let item of sampleData) {
      item.monthYear = getMonthYearStr(item.date);
    }

    const seeded = await Transaction.insertMany(sampleData);
    res.status(201).json({ success: true, message: 'Sample transactions seeded successfully', count: seeded.length });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to seed data', error: error.message });
  }
});

// ==========================================
// 10. CUSTOM CATEGORIES API
// ==========================================

// Get all custom categories
app.get('/api/categories', async (req, res) => {
  try {
    const categories = await Category.find().sort({ createdAt: 1 }).lean();
    res.json({ success: true, data: categories });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch categories', error: error.message });
  }
});

// Create a new custom category (optionally with a monthly budget)
app.post('/api/categories', async (req, res) => {
  try {
    const { name, type = 'expense', icon, iconType = 'image', budget } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }
    if (!['expense', 'income'].includes(type)) {
      return res.status(400).json({ success: false, message: 'Invalid category type' });
    }
    if (!icon || !icon.trim()) {
      return res.status(400).json({ success: false, message: 'Please select a category photo' });
    }

    const cleanName = name.trim();
    const existing = await Category.findOne({ nameLower: cleanName.toLowerCase(), type });
    if (existing && existing.id === req.body._id) {
      return res.json({ success: true, data: existing });
    }
    if (existing) {
      return res.status(409).json({ success: false, message: `Category "${cleanName}" already exists` });
    }

    const category = new Category({
      ...clientId(req.body._id),
      name: cleanName,
      nameLower: cleanName.toLowerCase(),
      type,
      icon: icon.trim(),
      iconType: iconType === 'emoji' ? 'emoji' : 'image'
    });

    const saved = await category.save();

    // If an initial budget amount was provided for an expense category, save it too
    const budgetAmt = parseFloat(budget);
    if (type === 'expense' && !isNaN(budgetAmt) && budgetAmt > 0) {
      await Budget.findOneAndUpdate(
        { categoryLower: cleanName.toLowerCase(), monthYear: 'default' },
        { category: cleanName, categoryLower: cleanName.toLowerCase(), amount: budgetAmt, monthYear: 'default' },
        { upsert: true, new: true, runValidators: true }
      );
    }

    res.status(201).json({ success: true, data: saved });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'Category already exists' });
    }
    console.error('Error creating category:', error);
    res.status(500).json({ success: false, message: 'Failed to create category', error: error.message });
  }
});

// Delete a custom category
app.delete('/api/categories/:id', async (req, res) => {
  try {
    const deleted = await Category.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    // Also clean up any recurring budget tied to this custom category
    await Budget.deleteMany({ categoryLower: deleted.nameLower, monthYear: 'default' });
    res.json({ success: true, message: 'Category deleted successfully', data: deleted });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({ success: false, message: 'Failed to delete category', error: error.message });
  }
});

// ==========================================
// 11. CATEGORY BUDGETS API (Recurring Monthly)
// ==========================================

// Get all category budgets
app.get('/api/budgets', async (req, res) => {
  try {
    const budgetDocs = await Budget.find({ monthYear: 'default' }).lean();
    const budgetsMap = {};
    for (const b of budgetDocs) {
      if (b.amount > 0) {
        budgetsMap[b.category] = b.amount;
      }
    }
    res.json({ success: true, data: budgetsMap, list: budgetDocs });
  } catch (error) {
    console.error('Error fetching budgets:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch budgets', error: error.message });
  }
});

// Set or update a category's monthly budget
app.put('/api/budgets', async (req, res) => {
  try {
    const { category, amount } = req.body;
    if (!category || !category.trim()) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }

    const cleanCat = category.trim();
    const numAmount = parseFloat(amount);

    if (isNaN(numAmount) || numAmount < 0) {
      return res.status(400).json({ success: false, message: 'Budget amount must be 0 or greater' });
    }

    if (numAmount === 0) {
      await Budget.deleteOne({ categoryLower: cleanCat.toLowerCase(), monthYear: 'default' });
      return res.json({ success: true, message: 'Budget removed', data: { category: cleanCat, amount: 0 } });
    }

    const updated = await Budget.findOneAndUpdate(
      { categoryLower: cleanCat.toLowerCase(), monthYear: 'default' },
      {
        category: cleanCat,
        categoryLower: cleanCat.toLowerCase(),
        amount: numAmount,
        monthYear: 'default'
      },
      { upsert: true, new: true, runValidators: true }
    );

    res.json({ success: true, data: updated });
  } catch (error) {
    console.error('Error saving budget:', error);
    res.status(500).json({ success: false, message: 'Failed to save budget', error: error.message });
  }
});

// Delete a category budget
app.delete('/api/budgets/:category', async (req, res) => {
  try {
    const cat = decodeURIComponent(req.params.category || '').trim();
    if (!cat) {
      return res.status(400).json({ success: false, message: 'Category is required' });
    }
    await Budget.deleteOne({ categoryLower: cat.toLowerCase(), monthYear: 'default' });
    res.json({ success: true, message: 'Budget removed' });
  } catch (error) {
    console.error('Error deleting budget:', error);
    res.status(500).json({ success: false, message: 'Failed to remove budget', error: error.message });
  }
});

// ==========================================
// 12. SAVINGS & SAFEKEEPING VAULT API (Separate Ledger)
// ==========================================

app.get('/api/vault', async (req, res) => {
  try {
    const entries = await VaultEntry.find().sort({ date: -1, createdAt: -1 }).lean();
    let totalSaved = 0;
    const byLabel = {};

    for (const e of entries) {
      const amt = Number(e.amount) || 0;
      const delta = e.entryType === 'withdraw' ? -amt : amt;
      totalSaved += delta;
      const key = e.title || 'General';
      byLabel[key] = (byLabel[key] || 0) + delta;
    }

    res.json({
      success: true,
      data: {
        totalSaved,
        byLabel,
        entries
      }
    });
  } catch (error) {
    console.error('Error fetching vault entries:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch vault entries', error: error.message });
  }
});

app.post('/api/vault', async (req, res) => {
  try {
    const { title, entryType = 'add', amount, date, notes } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Label or person name is required' });
    }
    if (!['add', 'withdraw'].includes(entryType)) {
      return res.status(400).json({ success: false, message: 'Entry type must be "add" or "withdraw"' });
    }
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be a positive number' });
    }

    const entry = new VaultEntry({
      title: title.trim(),
      entryType,
      amount: numAmount,
      date: date ? new Date(date) : new Date(),
      notes: notes ? notes.trim() : ''
    });

    const saved = await entry.save();
    res.status(201).json({ success: true, data: saved });
  } catch (error) {
    console.error('Error creating vault entry:', error);
    res.status(500).json({ success: false, message: 'Failed to save vault entry', error: error.message });
  }
});

app.put('/api/vault/:id', async (req, res) => {
  try {
    const { title, entryType, amount, date, notes } = req.body;
    const updateData = {};

    if (title !== undefined) {
      if (!title.trim()) return res.status(400).json({ success: false, message: 'Label cannot be empty' });
      updateData.title = title.trim();
    }
    if (entryType && ['add', 'withdraw'].includes(entryType)) {
      updateData.entryType = entryType;
    }
    if (amount !== undefined) {
      const numAmount = parseFloat(amount);
      if (isNaN(numAmount) || numAmount <= 0) {
        return res.status(400).json({ success: false, message: 'Amount must be a positive number' });
      }
      updateData.amount = numAmount;
    }
    if (date) updateData.date = new Date(date);
    if (notes !== undefined) updateData.notes = notes.trim();

    const updated = await VaultEntry.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Vault entry not found' });
    }
    res.json({ success: true, data: updated });
  } catch (error) {
    console.error('Error updating vault entry:', error);
    res.status(500).json({ success: false, message: 'Failed to update vault entry', error: error.message });
  }
});

app.delete('/api/vault/:id', async (req, res) => {
  try {
    const deleted = await VaultEntry.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Vault entry not found' });
    }
    res.json({ success: true, message: 'Vault entry deleted', data: deleted });
  } catch (error) {
    console.error('Error deleting vault entry:', error);
    res.status(500).json({ success: false, message: 'Failed to delete vault entry', error: error.message });
  }
});

// ==========================================
// 12B. VAULT CARDS API (Individual Topic/Person Cards)
// ==========================================

const round2 = n => Math.round(n * 100) / 100;
const cleanNote = note => String(note || '').trim().slice(0, 100);

// Change a card's balance and record it in the same write, so the two always agree.
// getDelta(balance) returns the change, or null to refuse it. opId makes retries harmless.
async function changeVaultBalance(cardId, { opId, kind, at, note, getDelta }) {
  for (let attempt = 0; attempt < 10; attempt++) {
    const card = await VaultCard.findById(cardId).lean();
    if (!card) return { status: 'missing' };
    if (opId && (card.history || []).some(h => String(h._id) === opId)) return { status: 'ok' };

    const before = card.balance || 0;
    const delta = getDelta(before);
    if (delta === null) return { status: 'refused', card };
    if (delta === 0) return { status: 'ok' };

    // Matches only if nothing else changed the balance since it was read
    const result = await VaultCard.updateOne(
      { _id: cardId, balance: card.balance, ...(opId && { 'history._id': { $ne: opId } }) },
      {
        $set: { balance: round2(before + delta) },
        $push: { history: { ...clientId(opId), before, delta, kind, at: clientTime(at), ...(note && { note }) } }
      },
      { runValidators: true }
    );
    if (result.modifiedCount === 1) return { status: 'ok' };
  }
  throw new Error('Vault card is busy, please try again');
}

// Correct (change = { amount, note }) or delete (change = null) one history entry
async function changeVaultEntry(cardId, entryId, change) {
  for (let attempt = 0; attempt < 10; attempt++) {
    const card = await VaultCard.findById(cardId).lean();
    const amended = card && amendVaultHistory(card.history || [], entryId, change);
    if (!amended) return { status: 'missing' };
    if (amended.lowest < 0) return { status: 'refused' };

    // Matches only if nothing else changed the card since it was read
    const result = await VaultCard.updateOne(
      { _id: cardId, balance: card.balance, updatedAt: card.updatedAt, history: { $size: card.history.length } },
      { $set: { balance: amended.balance, history: amended.history } },
      { runValidators: true }
    );
    if (result.matchedCount === 1) return { status: 'ok' };
  }
  throw new Error('Vault card is busy, please try again');
}

async function sendVaultEntryResult(res, cardId, status) {
  if (status === 'missing') {
    return res.status(404).json({ success: false, message: 'This entry no longer exists' });
  }
  if (status === 'refused') {
    return res.status(400).json({ success: false, message: 'Not saved: the card would go below ₹0' });
  }
  const [saved] = await recentVaultCards(cardId);
  res.json({ success: true, data: saved });
}

// Cards come with their latest 6 changes: 5 to show, and a 6th that means "there is more"
const recentVaultCards = cardId => VaultCard.aggregate([
  { $match: cardId ? { _id: new mongoose.Types.ObjectId(cardId) } : {} },
  { $sort: { position: 1, createdAt: -1 } }, // cards never arranged (new ones) come first
  { $set: { history: { $ifNull: ['$history', []] } } },
  { $set: { historyCount: { $size: '$history' }, history: { $slice: ['$history', -6] } } }
]);

app.get('/api/vault/cards', async (req, res) => {
  try {
    const cards = await recentVaultCards();
    res.json({ success: true, data: cards });
  } catch (error) {
    console.error('Error fetching vault cards:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch vault cards', error: error.message });
  }
});

app.get('/api/vault/cards/:id/history', async (req, res) => {
  try {
    const card = await VaultCard.findById(req.params.id).lean();
    if (!card) {
      return res.status(404).json({ success: false, message: 'Card not found' });
    }
    res.json({ success: true, data: card.history || [] });
  } catch (error) {
    console.error('Error fetching vault history:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch history', error: error.message });
  }
});

app.put('/api/vault/cards/:id/history/:entryId', async (req, res) => {
  try {
    const change = {};
    if (req.body.note !== undefined) change.note = cleanNote(req.body.note);
    if (req.body.amount !== undefined) {
      change.amount = round2(parseFloat(req.body.amount));
      if (isNaN(change.amount) || change.amount < 0) {
        return res.status(400).json({ success: false, message: 'Please enter a valid amount' });
      }
    }
    const { status } = await changeVaultEntry(req.params.id, req.params.entryId, change);
    await sendVaultEntryResult(res, req.params.id, status);
  } catch (error) {
    console.error('Error updating vault entry:', error);
    res.status(500).json({ success: false, message: 'Failed to update entry', error: error.message });
  }
});

app.delete('/api/vault/cards/:id/history/:entryId', async (req, res) => {
  try {
    const { status } = await changeVaultEntry(req.params.id, req.params.entryId, null);
    await sendVaultEntryResult(res, req.params.id, status);
  } catch (error) {
    console.error('Error deleting vault entry:', error);
    res.status(500).json({ success: false, message: 'Failed to delete entry', error: error.message });
  }
});

app.post('/api/vault/cards', async (req, res) => {
  try {
    const { name, balance = 0, opId, at } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Card name is required' });
    }
    const numBal = round2(parseFloat(balance) || 0);
    if (numBal < 0) {
      return res.status(400).json({ success: false, message: 'Amount cannot be negative' });
    }
    const card = new VaultCard({
      ...clientId(req.body._id),
      name: name.trim(),
      balance: numBal,
      history: numBal > 0 ? [{ ...clientId(opId), before: 0, delta: numBal, kind: 'open', at: clientTime(at) }] : []
    });
    const saved = await saveOnce(card);
    res.status(201).json({ success: true, data: saved });
  } catch (error) {
    console.error('Error creating vault card:', error);
    res.status(500).json({ success: false, message: 'Failed to create card', error: error.message });
  }
});

app.patch('/api/vault/cards/:id/adjust', async (req, res) => {
  try {
    const { action, amount, opId, at, note } = req.body;
    if (!['add', 'withdraw'].includes(action)) {
      return res.status(400).json({ success: false, message: 'Action must be "add" or "withdraw"' });
    }
    const numAmt = round2(parseFloat(amount));
    if (isNaN(numAmt) || numAmt <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be greater than zero' });
    }

    const { status, card } = await changeVaultBalance(req.params.id, {
      opId: clientId(opId)._id,
      kind: action,
      at,
      note: cleanNote(note),
      getDelta: balance => (action === 'add' ? numAmt : (numAmt > balance ? null : -numAmt))
    });
    if (status === 'missing') {
      return res.status(404).json({ success: false, message: 'Card not found' });
    }
    if (status === 'refused') {
      return res.status(400).json({ success: false, message: `Insufficient balance in ${card.name} (₹${card.balance})` });
    }
    const [saved] = await recentVaultCards(req.params.id);
    res.json({ success: true, data: saved });
  } catch (error) {
    console.error('Error adjusting vault card:', error);
    res.status(500).json({ success: false, message: 'Failed to update card balance', error: error.message });
  }
});

// The ids of all cards, top one first
app.put('/api/vault/cards/order', async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || !ids.every(id => clientId(id)._id)) {
      return res.status(400).json({ success: false, message: 'Card order is not valid' });
    }
    if (ids.length > 0) {
      await VaultCard.bulkWrite(ids.map((id, position) => ({
        updateOne: { filter: { _id: id }, update: { $set: { position } } }
      })));
    }
    res.json({ success: true });
  } catch (error) {
    console.error('Error ordering vault cards:', error);
    res.status(500).json({ success: false, message: 'Failed to save the card order', error: error.message });
  }
});

app.put('/api/vault/cards/:id', async (req, res) => {
  try {
    const { name, balance, opId, at } = req.body;
    if (name !== undefined && !name.trim()) {
      return res.status(400).json({ success: false, message: 'Card name cannot be empty' });
    }
    const numBal = balance === undefined ? null : round2(parseFloat(balance));
    if (numBal !== null && (isNaN(numBal) || numBal < 0)) {
      return res.status(400).json({ success: false, message: 'Balance cannot be negative' });
    }

    if (name !== undefined) {
      await VaultCard.updateOne({ _id: req.params.id }, { name: name.trim() }, { runValidators: true });
    }
    if (numBal !== null) {
      await changeVaultBalance(req.params.id, {
        opId: clientId(opId)._id,
        kind: 'edit',
        at,
        getDelta: current => round2(numBal - current)
      });
    }

    const [updated] = await recentVaultCards(req.params.id);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Card not found' });
    }
    res.json({ success: true, data: updated });
  } catch (error) {
    console.error('Error updating vault card:', error);
    res.status(500).json({ success: false, message: 'Failed to update card', error: error.message });
  }
});

app.delete('/api/vault/cards/:id', async (req, res) => {
  try {
    const deleted = await VaultCard.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Card not found' });
    }
    res.json({ success: true, message: 'Card deleted', data: deleted });
  } catch (error) {
    console.error('Error deleting vault card:', error);
    res.status(500).json({ success: false, message: 'Failed to delete card', error: error.message });
  }
});

// ==========================================
// 13. LEND & BORROW TRACKER API (Separate Ledger)
// ==========================================

app.get('/api/debts', async (req, res) => {
  try {
    const entries = await DebtEntry.find().sort({ status: 1, date: -1, createdAt: -1 }).lean();
    let totalToReceive = 0;
    let totalToPay = 0;

    for (const d of entries) {
      if (d.status === 'pending') {
        const amt = Number(d.amount) || 0;
        if (d.type === 'lent') totalToReceive += amt;
        else if (d.type === 'borrowed') totalToPay += amt;
      }
    }

    res.json({
      success: true,
      data: {
        totalToReceive,
        totalToPay,
        entries
      }
    });
  } catch (error) {
    console.error('Error fetching debts:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch debts', error: error.message });
  }
});

app.post('/api/debts', async (req, res) => {
  try {
    const { type, personName, amount, status = 'pending', date, notes } = req.body;

    if (!type || !['lent', 'borrowed'].includes(type)) {
      return res.status(400).json({ success: false, message: 'Type must be "lent" or "borrowed"' });
    }
    if (!personName || !personName.trim()) {
      return res.status(400).json({ success: false, message: 'Person name is required' });
    }
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be a positive number' });
    }

    const entry = new DebtEntry({
      ...clientId(req.body._id),
      type,
      personName: personName.trim(),
      amount: numAmount,
      status: ['pending', 'settled'].includes(status) ? status : 'pending',
      date: date ? new Date(date) : new Date(),
      notes: notes ? notes.trim() : ''
    });

    const saved = await saveOnce(entry);
    res.status(201).json({ success: true, data: saved });
  } catch (error) {
    console.error('Error creating debt entry:', error);
    res.status(500).json({ success: false, message: 'Failed to save debt entry', error: error.message });
  }
});

app.put('/api/debts/:id', async (req, res) => {
  try {
    const { type, personName, amount, status, date, notes } = req.body;
    const updateData = {};

    if (type && ['lent', 'borrowed'].includes(type)) updateData.type = type;
    if (personName !== undefined) {
      if (!personName.trim()) return res.status(400).json({ success: false, message: 'Person name cannot be empty' });
      updateData.personName = personName.trim();
    }
    if (amount !== undefined) {
      const numAmount = parseFloat(amount);
      if (isNaN(numAmount) || numAmount <= 0) {
        return res.status(400).json({ success: false, message: 'Amount must be a positive number' });
      }
      updateData.amount = numAmount;
    }
    if (status && ['pending', 'settled'].includes(status)) updateData.status = status;
    if (date) updateData.date = new Date(date);
    if (notes !== undefined) updateData.notes = notes.trim();

    const updated = await DebtEntry.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Debt entry not found' });
    }
    res.json({ success: true, data: updated });
  } catch (error) {
    console.error('Error updating debt entry:', error);
    res.status(500).json({ success: false, message: 'Failed to update debt entry', error: error.message });
  }
});

app.delete('/api/debts/:id', async (req, res) => {
  try {
    const deleted = await DebtEntry.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Debt entry not found' });
    }
    res.json({ success: true, message: 'Debt entry deleted', data: deleted });
  } catch (error) {
    console.error('Error deleting debt entry:', error);
    res.status(500).json({ success: false, message: 'Failed to delete debt entry', error: error.message });
  }
});

// Fallback route to serve index.html for client-side routing
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 CashFlow Server running on port ${PORT}`);
  console.log(`📱 App URL: http://localhost:${PORT}`);
});
