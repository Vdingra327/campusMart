const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide product title'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters']
    },
    description: {
      type: String,
      required: [true, 'Please provide product description'],
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    category: {
      type: String,
      required: [true, 'Please select a category'],
      enum: [
        'Books',
        'Notes',
        'Stationery',
        'Electronics',
        'Furniture',
        'Sports',
        'Clothing',
        'Other'
      ]
    },
    condition: {
      type: String,
      required: [true, 'Please specify product condition'],
      enum: ['New', 'Like New', 'Good', 'Fair', 'Poor']
    },
    age: {
      type: String,
      required: [true, 'Please specify product age'],
      enum: [
        'Less than 1 month',
        '1-3 months',
        '3-6 months',
        '6-12 months',
        'More than 1 year'
      ]
    },
    price: {
      type: Number,
      required: [true, 'Please provide product price'],
      min: [0, 'Price cannot be negative']
    },
    images: {
      type: [String], // Array of image paths
      validate: {
        validator: function (v) {
          return v.length > 0 && v.length <= 5;
        },
        message: 'Please upload between 1 and 5 images'
      }
    },
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'sold'],
      default: 'pending'
    },
    rejectionReason: {
      type: String,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Index for faster queries
productSchema.index({ status: 1, category: 1 });
productSchema.index({ sellerId: 1 });

module.exports = mongoose.model('Product', productSchema);