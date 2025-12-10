const express = require('express');
const router = express.Router();
const communityController = require('../controllers/communityController');
const auth = require('../middlewares/auth'); // Import auth middleware

// สร้างโพสต์ใหม่ - Add auth.authenticate middleware
router.post('/', auth.authenticate, communityController.createPost);
// ดูโพสต์ทั้งหมด
router.get('/', communityController.getPosts);
// ดูโพสต์เดียว
router.get('/:postId', communityController.getPostById);
// แก้ไขโพสต์ - เพิ่ม auth middleware
router.put('/:postId', auth.authenticate, communityController.updatePost);
// ลบโพสต์ - เพิ่ม auth middleware
router.delete('/:postId', auth.authenticate, communityController.deletePost);

module.exports = router;