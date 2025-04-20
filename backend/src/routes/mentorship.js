const express = require('express');
const router = express.Router();
const mentorshipController = require('../controllers/mentorshipController');

// สร้างโปรไฟล์ mentor/mentee
router.post('/', mentorshipController.createProfile);
// ดูโปรไฟล์ทั้งหมด
router.get('/', mentorshipController.getProfiles);
// ดูโปรไฟล์เดียว
router.get('/:profileId', mentorshipController.getProfileById);
// แก้ไขโปรไฟล์
router.put('/:profileId', mentorshipController.updateProfile);
// ลบโปรไฟล์
router.delete('/:profileId', mentorshipController.deleteProfile);
// ส่งคำขอเชื่อมต่อ
router.post('/:profileId/request', mentorshipController.sendConnectionRequest);
// ยอมรับคำขอเชื่อมต่อ
router.post('/:profileId/accept', mentorshipController.acceptConnectionRequest);

module.exports = router;