const mongoose = require('mongoose');

const CategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Category name is required'],
    trim: true,
    maxlength: [30, 'Category name cannot exceed 30 characters']
  },
  nameLower: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['expense', 'income'],
    default: 'expense',
    required: true
  },
  icon: {
    type: String,
    required: [true, 'Category photo or icon is required'],
    trim: true
  },
  iconType: {
    type: String,
    enum: ['image', 'emoji'],
    default: 'image'
  }
}, {
  timestamps: true
});

CategorySchema.index({ nameLower: 1, type: 1 }, { unique: true });

CategorySchema.pre('validate', function() {
  if (this.name) {
    this.nameLower = this.name.trim().toLowerCase();
  }
});

module.exports = mongoose.model('Category', CategorySchema);
