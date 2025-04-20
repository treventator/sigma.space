const express = require('express');
const router = express.Router();
const communityController = require('../controllers/communityController');

// สร้างโพสต์ใหม่
router.post('/', communityController.createPost);
// ดูโพสต์ทั้งหมด
router.get('/', communityController.getPosts);
// ดูโพสต์เดียว
router.get('/:postId', communityController.getPostById);
// แก้ไขโพสต์
router.put('/:postId', communityController.updatePost);
// ลบโพสต์
router.delete('/:postId', communityController.deletePost);

module.exports = router;