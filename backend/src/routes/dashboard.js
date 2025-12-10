const express = require('express');
const router = express.Router();
const { getDashboardStats } = require('../controllers/dashboardController');
const { 
  authenticate
} = require('../middlewares/auth');

// GET /api/dashboard - Fetch dashboard statistics
router.get('/', authenticate, getDashboardStats);

module.exports = router;