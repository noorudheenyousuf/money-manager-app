const mongoose = require('mongoose');

const BudgetSchema = new mongoose.Schema({
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true
  },
  categoryLower: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  amount: {
    type: Number,
    required: [true, 'Budget amount is required'],
    min: [0, 'Budget amount cannot be negative']
  },
  monthYear: {
    type: String,
    default: 'default', // 'default' applies recurringly to every month
    trim: true
  }
}, {
  timestamps: true
});

BudgetSchema.index({ categoryLower: 1, monthYear: 1 }, { unique: true });

BudgetSchema.pre('validate', function() {
  if (this.category) {
    this.categoryLower = this.category.trim().toLowerCase();
  }
});

module.exports = mongoose.model('Budget', BudgetSchema);
