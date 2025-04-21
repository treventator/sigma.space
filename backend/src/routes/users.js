const express = require('express');
const router = express.Router();
const usersController = require('../controllers/usersController');
const authMiddleware = require('../middlewares/auth');
const multer = require('multer');
const path = require('path');

// กำหนดการตั้งค่า multer สำหรับอัปโหลดรูปภาพ
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/profiles/'); // ตำแหน่งที่เก็บไฟล์
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${path.basename(file.originalname)}`);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // จำกัดขนาดไฟล์ 5MB
  fileFilter: (req, file, cb) => {
    // รองรับเฉพาะไฟล์รูปภาพ
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('รองรับเฉพาะไฟล์รูปภาพเท่านั้น'), false);
    }
    cb(null, true);
  }
});

// Routes สำหรับการสมัครและเข้าสู่ระบบ (Public routes)
router.post('/signup', usersController.signup);
router.post('/signin', usersController.signin);
router.post('/verify-otp', usersController.verifyOtp);

// Routes สำหรับลืมรหัสผ่านและรีเซ็ตรหัสผ่าน (Public routes)
router.post('/forgot-password', usersController.forgotPassword);
router.get('/reset-password/:token', usersController.verifyResetToken);
router.post('/reset-password/:token', usersController.resetPassword);

// Endpoint สำหรับ refresh session (รีเซ็ต idle timeout)
router.post('/session/keep-alive', authMiddleware.authenticate, (req, res) => {
  return res.status(200).json({ message: 'Session refreshed successfully' });
});

// Routes สำหรับจัดการโปรไฟล์ (Protected routes ที่ใช้ session timeout)
router.get('/profile/:userId', authMiddleware.authenticate, authMiddleware.checkSessionTimeout, usersController.getProfile);
router.put('/profile/:userId', authMiddleware.authenticate, authMiddleware.checkSessionTimeout, usersController.updateProfile);
router.post('/profile/:userId/image', authMiddleware.authenticate, authMiddleware.checkSessionTimeout, upload.single('profileImage'), usersController.uploadProfileImage);
router.post('/change-password', authMiddleware.authenticate, authMiddleware.checkSessionTimeout, usersController.changePassword);

// Route สำหรับดูข้อมูลรางวัล (Protected routes)
router.get('/rewards', authMiddleware.authenticate, authMiddleware.checkSessionTimeout, usersController.getRewards);

// Routes สำหรับผู้ดูแลระบบ (Admin routes ที่ใช้ session timeout)
router.get('/admin/users', authMiddleware.authenticate, authMiddleware.checkSessionTimeout, authMiddleware.isAdmin, usersController.getAllUsers);
router.put('/admin/users/:userId/role', authMiddleware.authenticate, authMiddleware.checkSessionTimeout, authMiddleware.isAdmin, usersController.updateUserRole);

module.exports = router;