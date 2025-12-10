const express = require('express');
const router = express.Router();
const ideasController = require('../controllers/ideasController');
const auth = require('../middlewares/auth');

// สร้างไอเดียใหม่
router.post('/', auth.authenticate, ideasController.createIdea);

// ดึงไอเดียทั้งหมด
router.get('/', auth.authenticate, ideasController.getAllIdeas);

// ดึงไอเดียตาม ID
router.get('/:id', auth.authenticate, ideasController.getIdeaById);

// อัปเดตไอเดีย
router.put('/:id', auth.authenticate, ideasController.updateIdea);

// ลบไอเดีย
router.delete('/:id', auth.authenticate, ideasController.deleteIdea);

// แชร์ไอเดีย
router.post('/:id/share', auth.authenticate, ideasController.shareIdea);

module.exports = router; 