const Product = require('../models/Product');
const Interest = require('../models/Interest');
const User = require('../models/User');

/**
 * @desc    Create a new product
 * @route   POST /api/products
 * @access  Private
 */
const createProduct = async (req, res) => {
  try {
    const { title, description, category, condition, age, price } = req.body;

    // Validate required fields
    if (!title || !description || !category || !condition || !age || !price) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Check if images are uploaded
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please upload at least one product image'
      });
    }

    // Get image paths
    const imagePaths = req.files.map((file) => `/uploads/productImages/${file.filename}`);

    // Create product
    const product = await Product.create({
      title,
      description,
      category,
      condition,
      age,
      price,
      images: imagePaths,
      sellerId: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully and pending approval',
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc    Get all approved products (for buyers)
 * @route   GET /api/products
 * @access  Public
 */
const getAllProducts = async (req, res) => {
  try {
    const { category, minPrice, maxPrice, condition, search, sort } = req.query;

    // Build query
    let query = { status: 'approved' };

    // Filter by category
    if (category) {
      query.category = category;
    }

    // Filter by price range
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Filter by condition
    if (condition) {
      query.condition = condition;
    }

    // Search by title or description
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Sort options
    let sortOption = { createdAt: -1 }; // Default: newest first
    if (sort === 'price-asc') sortOption = { price: 1 };
    if (sort === 'price-desc') sortOption = { price: -1 };
    if (sort === 'oldest') sortOption = { createdAt: 1 };

    const products = await Product.find(query)
      .populate('sellerId', 'name email phone')
      .sort(sortOption);

    res.json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc    Get single product by ID
 * @route   GET /api/products/:id
 * @access  Public
 */
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      'sellerId',
      'name email phone'
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc    Update product
 * @route   PUT /api/products/:id
 * @access  Private (Seller only)
 */
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check if user is the seller
    if (product.sellerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this product'
      });
    }

    // Update fields
    const { title, description, category, condition, age, price } = req.body;

    product.title = title || product.title;
    product.description = description || product.description;
    product.category = category || product.category;
    product.condition = condition || product.condition;
    product.age = age || product.age;
    product.price = price || product.price;

    // If new images uploaded, update them
    if (req.files && req.files.length > 0) {
      const imagePaths = req.files.map((file) => `/uploads/productImages/${file.filename}`);
      product.images = imagePaths;
    }

    // Reset status to pending if product was rejected before
    if (product.status === 'rejected') {
      product.status = 'pending';
      product.rejectionReason = null;
    }

    const updatedProduct = await product.save();

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: updatedProduct
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc    Delete product
 * @route   DELETE /api/products/:id
 * @access  Private (Seller only)
 */
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check if user is the seller
    if (product.sellerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this product'
      });
    }

    await Product.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc    Get products by seller (Seller Dashboard)
 * @route   GET /api/products/seller/my-products
 * @access  Private
 */
const getSellerProducts = async (req, res) => {
  try {
    const products = await Product.find({ sellerId: req.user._id }).sort({
      createdAt: -1
    });

    res.json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc    Mark product as sold
 * @route   PUT /api/products/:id/sold
 * @access  Private (Seller only)
 */
const markProductAsSold = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check if user is the seller
    if (product.sellerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this product'
      });
    }

    product.status = 'sold';
    await product.save();

    res.json({
      success: true,
      message: 'Product marked as sold',
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc    Express interest in a product
 * @route   POST /api/products/:id/interest
 * @access  Private
 */
const expressInterest = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check if product is approved
    if (product.status !== 'approved') {
      return res.status(400).json({
        success: false,
        message: 'Cannot express interest in this product'
      });
    }

    // Check if user is the seller
    if (product.sellerId.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot express interest in your own product'
      });
    }

    // Check if interest already exists
    const existingInterest = await Interest.findOne({
      productId: req.params.id,
      buyerId: req.user._id
    });

    if (existingInterest) {
      return res.status(400).json({
        success: false,
        message: 'You have already expressed interest in this product'
      });
    }

    // Create interest
    const interest = await Interest.create({
      productId: req.params.id,
      buyerId: req.user._id,
      message: req.body.message || ''
    });

    const populatedInterest = await Interest.findById(interest._id).populate(
      'buyerId',
      'name email phone'
    );

    res.status(201).json({
      success: true,
      message: 'Interest expressed successfully',
      data: populatedInterest
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc    Get all interested buyers for a product (for seller)
 * @route   GET /api/products/:id/interests
 * @access  Private (Seller only)
 */
const getProductInterests = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check if user is the seller
    if (product.sellerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view interests for this product'
      });
    }

    const interests = await Interest.find({
      productId: req.params.id,
      status: 'active'
    })
      .populate('buyerId', 'name email phone')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: interests.length,
      data: interests
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getSellerProducts,
  markProductAsSold,
  expressInterest,
  getProductInterests
};