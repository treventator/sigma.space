const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middlewares/authMiddleware');
const goalController = require('../controllers/goalController');

/**
 * @route GET /api/goals
 * @desc Get all goals for the authenticated user
 * @access Private
 */
router.get('/', verifyToken, goalController.getAllGoals);

/**
 * @route GET /api/goals/:id
 * @desc Get a specific goal by ID
 * @access Private
 */
router.get('/:id', verifyToken, goalController.getGoalById);

/**
 * @route POST /api/goals
 * @desc Create a new goal
 * @access Private
 */
router.post('/', verifyToken, goalController.createGoal);

/**
 * @route PUT /api/goals/:id
 * @desc Update an existing goal
 * @access Private
 */
router.put('/:id', verifyToken, goalController.updateGoal);

/**
 * @route DELETE /api/goals/:id
 * @desc Delete a goal
 * @access Private
 */
router.delete('/:id', verifyToken, goalController.deleteGoal);

/**
 * @route PATCH /api/goals/:id/progress
 * @desc Update goal progress based on habit completion
 * @access Private
 */
router.patch('/:id/progress', verifyToken, goalController.updateGoalProgress);

/**
 * @route GET /api/goals/rewards
 * @desc Get rewards earned from goals
 * @access Private
 */
router.get('/rewards', verifyToken, goalController.getRewards);

module.exports = router; 