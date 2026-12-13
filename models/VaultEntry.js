const mongoose = require('mongoose');

const VaultEntrySchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Label or person name is required'],
    trim: true,
    maxlength: [40, 'Label cannot exceed 40 characters']
  },
  entryType: {
    type: String,
    enum: ['add', 'withdraw'],
    default: 'add',
    required: true
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0.01, 'Amount must be greater than zero']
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

VaultEntrySchema.index({ date: -1, createdAt: -1 });

module.exports = mongoose.model('VaultEntry', VaultEntrySchema);
