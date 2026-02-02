const mongoose = require('mongoose');

const interestSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    buyerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    message: {
      type: String,
      trim: true,
      maxlength: [500, 'Message cannot exceed 500 characters'],
      default: ''
    },
    status: {
      type: String,
      enum: ['active', 'withdrawn'],
      default: 'active'
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate interest from same buyer on same product
interestSchema.index({ productId: 1, buyerId: 1 }, { unique: true });

module.exports = mongoose.model('Interest', interestSchema);