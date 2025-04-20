const express = require('express');
const router = express.Router();
const challengesController = require('../controllers/challengesController');

// สร้างชาเลนจ์ใหม่
router.post('/', challengesController.createChallenge);
// ดูชาเลนจ์ทั้งหมด
router.get('/', challengesController.getChallenges);
// ดูชาเลนจ์เดียว
router.get('/:challengeId', challengesController.getChallengeById);
// แก้ไขชาเลนจ์
router.put('/:challengeId', challengesController.updateChallenge);
// ลบชาเลนจ์
router.delete('/:challengeId', challengesController.deleteChallenge);
// เข้าร่วมชาเลนจ์
router.post('/:challengeId/join', challengesController.joinChallenge);
// ทำชาเลนจ์สำเร็จ
router.post('/:challengeId/complete', challengesController.completeChallenge);
// ดูความคืบหน้าของ badge
router.get('/:challengeId/badge', challengesController.getBadgeProgress);

module.exports = router;