const express = require('express');
const router = express.Router();
const { listActiveRewards, claimReward } = require('../controllers/rewardsController');
const { 
  authenticate
} = require('../middlewares/auth');

// GET /api/rewards - List all active rewards
router.get('/', authenticate, listActiveRewards);

// POST /api/rewards/:rewardId/claim - Claim a specific reward
router.post('/:rewardId/claim', authenticate, claimReward);

module.exports = router; 