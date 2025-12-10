const express = require('express');
const router = express.Router();
const {
  createHabit,
  getHabits,
  getHabitById,
  updateHabit,
  deleteHabit,
  toggleHabitCompletion,
  getCompatibleGoals
} = require('../controllers/habitsController');
const { authenticate } = require('../middlewares/auth');

// Route to get compatible goals for a habit type
router.get('/compatible-goals', authenticate, getCompatibleGoals);

// Routes for /api/habits
router.route('/')
  .post(authenticate, createHabit)
  .get(authenticate, getHabits);

router.route('/:habitId')
  .get(authenticate, getHabitById)
  .put(authenticate, updateHabit)
  .delete(authenticate, deleteHabit);

// New route for toggling completion
router.post('/:habitId/toggle_completion', authenticate, toggleHabitCompletion);

// Deprecated or future routes (keep commented or remove)
// router.put('/:habitId/streak', protect, updateStreak);
// router.post('/:habitId/reminder', protect, setReminder);

module.exports = router;