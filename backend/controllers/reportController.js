const Report = require('../models/Report');
const Product = require('../models/Product');
const User = require('../models/User');

/**
 * @desc    Create a new report
 * @route   POST /api/reports
 * @access  Private
 */
const createReport = async (req, res) => {
  try {
    const { reportType, reportedProduct, reportedUser, reason, description } = req.body;

    // Validate input
    if (!reportType || !reason) {
      return res.status(400).json({
        success: false,
        message: 'Please provide report type and reason'
      });
    }

    // Validate report type and target
    if (reportType === 'product' && !reportedProduct) {
      return res.status(400).json({
        success: false,
        message: 'Please provide product ID for product report'
      });
    }

    if (reportType === 'user' && !reportedUser) {
      return res.status(400).json({
        success: false,
        message: 'Please provide user ID for user report'
      });
    }

    // Check if product/user exists
    if (reportType === 'product') {
      const product = await Product.findById(reportedProduct);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }

      // Cannot report own product
      if (product.sellerId.toString() === req.user._id.toString()) {
        return res.status(400).json({
          success: false,
          message: 'You cannot report your own product'
        });
      }
    }

    if (reportType === 'user') {
      const user = await User.findById(reportedUser);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Cannot report self
      if (reportedUser === req.user._id.toString()) {
        return res.status(400).json({
          success: false,
          message: 'You cannot report yourself'
        });
      }
    }

    // Create report
    const report = await Report.create({
      reportedBy: req.user._id,
      reportType,
      reportedProduct: reportType === 'product' ? reportedProduct : null,
      reportedUser: reportType === 'user' ? reportedUser : null,
      reason,
      description
    });

    const populatedReport = await Report.findById(report._id)
      .populate('reportedBy', 'name email')
      .populate('reportedProduct', 'title')
      .populate('reportedUser', 'name email');

    res.status(201).json({
      success: true,
      message: 'Report submitted successfully',
      data: populatedReport
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc    Get all reports (Admin only)
 * @route   GET /api/reports
 * @access  Private/Admin
 */
const getAllReports = async (req, res) => {
  try {
    const { status, reportType } = req.query;

    let query = {};

    // Filter by status
    if (status) {
      query.status = status;
    }

    // Filter by report type
    if (reportType) {
      query.reportType = reportType;
    }

    const reports = await Report.find(query)
      .populate('reportedBy', 'name email phone')
      .populate('reportedProduct', 'title images')
      .populate('reportedUser', 'name email phone')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: reports.length,
      data: reports
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc    Get single report by ID
 * @route   GET /api/reports/:id
 * @access  Private/Admin
 */
const getReportById = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('reportedBy', 'name email phone')
      .populate('reportedProduct', 'title description images sellerId')
      .populate('reportedUser', 'name email phone');

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    res.json({
      success: true,
      data: report
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc    Update report status
 * @route   PUT /api/reports/:id
 * @access  Private/Admin
 */
const updateReportStatus = async (req, res) => {
  try {
    const { status, adminNotes } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Please provide status'
      });
    }

    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    report.status = status;
    if (adminNotes) {
      report.adminNotes = adminNotes;
    }

    await report.save();

    const updatedReport = await Report.findById(report._id)
      .populate('reportedBy', 'name email')
      .populate('reportedProduct', 'title')
      .populate('reportedUser', 'name email');

    res.json({
      success: true,
      message: 'Report status updated successfully',
      data: updatedReport
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc    Delete a report
 * @route   DELETE /api/reports/:id
 * @access  Private/Admin
 */
const deleteReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    await Report.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Report deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc    Get user's own reports
 * @route   GET /api/reports/my-reports
 * @access  Private
 */
const getMyReports = async (req, res) => {
  try {
    const reports = await Report.find({ reportedBy: req.user._id })
      .populate('reportedProduct', 'title images')
      .populate('reportedUser', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: reports.length,
      data: reports
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  createReport,
  getAllReports,
  getReportById,
  updateReportStatus,
  deleteReport,
  getMyReports
};