const express = require('express');
const router = express.Router();
const {
  createReport,
  getAllReports,
  getReportById,
  updateReportStatus,
  deleteReport,
  getMyReports
} = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

// User routes
router.post('/', protect, createReport);
router.get('/my-reports', protect, getMyReports);

// Admin routes
router.get('/', protect, admin, getAllReports);
router.get('/:id', protect, admin, getReportById);
router.put('/:id', protect, admin, updateReportStatus);
router.delete('/:id', protect, admin, deleteReport);

module.exports = router;