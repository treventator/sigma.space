const express = require('express');
const router = express.Router();
const habitsController = require('../controllers/habitsController');

// สร้างนิสัยใหม่
router.post('/', habitsController.createHabit);
// ดูนิสัยทั้งหมด
router.get('/', habitsController.getHabits);
// ดูนิสัยเดียว
router.get('/:habitId', habitsController.getHabitById);
// แก้ไขนิสัย
router.put('/:habitId', habitsController.updateHabit);
// ลบนิสัย
router.delete('/:habitId', habitsController.deleteHabit);
// อัปเดต streak
router.post('/:habitId/streak', habitsController.updateStreak);
// ตั้งเตือนนิสัย
router.post('/:habitId/reminder', habitsController.setReminder);

module.exports = router;