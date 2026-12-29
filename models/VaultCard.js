const mongoose = require('mongoose');

// One line of a card's history: the balance before, and what was added or taken
const VaultHistorySchema = new mongoose.Schema({
  before: { type: Number, required: true },
  delta: { type: Number, required: true },
  kind: { type: String, enum: ['open', 'add', 'withdraw', 'edit'], required: true },
  at: { type: Date, default: Date.now },
  note: { type: String, trim: true, maxlength: 100 },
  amended: Boolean // the amount was corrected later
});

const VaultCardSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Card name is required'],
    trim: true,
    maxlength: [40, 'Card name cannot exceed 40 characters']
  },
  balance: {
    type: Number,
    default: 0,
    min: [0, 'Balance cannot be negative']
  },
  position: Number, // set once the cards are arranged by hand; 0 is the top
  history: [VaultHistorySchema] // oldest first
}, {
  timestamps: true
});

VaultCardSchema.index({ createdAt: -1 });

module.exports = mongoose.model('VaultCard', VaultCardSchema);
