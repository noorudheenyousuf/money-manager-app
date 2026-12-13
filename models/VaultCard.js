const mongoose = require('mongoose');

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
  }
}, {
  timestamps: true
});

VaultCardSchema.index({ createdAt: -1 });

module.exports = mongoose.model('VaultCard', VaultCardSchema);
