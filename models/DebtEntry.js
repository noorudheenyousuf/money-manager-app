const mongoose = require('mongoose');

const DebtEntrySchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['lent', 'borrowed'],
    required: [true, 'Debt type is required (lent or borrowed)']
  },
  personName: {
    type: String,
    required: [true, 'Person name is required'],
    trim: true,
    maxlength: [40, 'Person name cannot exceed 40 characters']
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0.01, 'Amount must be greater than zero']
  },
  status: {
    type: String,
    enum: ['pending', 'settled'],
    default: 'pending',
    index: true
  },
  date: {
    type: Date,
    default: Date.now,
    required: true
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [200, 'Notes cannot exceed 200 characters'],
    default: ''
  }
}, {
  timestamps: true
});

DebtEntrySchema.index({ status: 1, date: -1, createdAt: -1 });

module.exports = mongoose.model('DebtEntry', DebtEntrySchema);
