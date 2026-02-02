const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    reportType: {
      type: String,
      enum: ['product', 'user'],
      required: true
    },
    reportedProduct: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null
    },
    reportedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    reason: {
      type: String,
      required: [true, 'Please provide a reason for reporting'],
      enum: [
        'Inappropriate Content',
        'Spam',
        'Fraudulent',
        'Offensive',
        'Misleading Information',
        'Other'
      ]
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters']
    },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'action-taken', 'dismissed'],
      default: 'pending'
    },
    adminNotes: {
      type: String,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Validation: Either reportedProduct OR reportedUser must be present
reportSchema.pre('save', function (next) {
  if (this.reportType === 'product' && !this.reportedProduct) {
    return next(new Error('Reported product is required for product reports'));
  }
  if (this.reportType === 'user' && !this.reportedUser) {
    return next(new Error('Reported user is required for user reports'));
  }
  next();
});

module.exports = mongoose.model('Report', reportSchema);