const express = require('express');
const router = express.Router();
const goalsController = require('../controllers/goalsController');

// สร้างเป้าหมายใหม่
router.post('/', goalsController.createGoal);
// ดูเป้าหมายทั้งหมด
router.get('/', goalsController.getGoals);
// ดูเป้าหมายเดียว
router.get('/:goalId', goalsController.getGoalById);
// แก้ไขเป้าหมาย
router.put('/:goalId', goalsController.updateGoal);
// ลบเป้าหมาย
router.delete('/:goalId', goalsController.deleteGoal);

module.exports = router;