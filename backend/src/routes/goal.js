const express = require('express');
const router = express.Router();
const { authenticate } = require('../middlewares/auth');
const goalController = require('../controllers/goalController');

/**
 * @route GET /api/goals
 * @desc Get all goals for the authenticated user
 * @access Private
 */
router.get('/', authenticate, goalController.getAllGoals);

/**
 * @route GET /api/goals/:id
 * @desc Get a specific goal by ID
 * @access Private
 */
router.get('/:id', authenticate, goalController.getGoalById);

/**
 * @route POST /api/goals
 * @desc Create a new goal
 * @access Private
 */
router.post('/', authenticate, goalController.createGoal);

/**
 * @route PUT /api/goals/:id
 * @desc Update an existing goal
 * @access Private
 */
router.put('/:id', authenticate, goalController.updateGoal);

/**
 * @route DELETE /api/goals/:id
 * @desc Delete a goal
 * @access Private
 */
router.delete('/:id', authenticate, goalController.deleteGoal);

/**
 * @route PATCH /api/goals/:id/progress
 * @desc Update goal progress based on habit completion
 * @access Private
 */
router.patch('/:id/progress', authenticate, goalController.updateGoalProgress);

/**
 * @route GET /api/goals/rewards
 * @desc Get rewards earned from goals
 * @access Private
 */
router.get('/rewards', authenticate, goalController.getRewards);

module.exports = router; 