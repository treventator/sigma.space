/**
 * Middleware สำหรับตรวจสอบ JWT token และการยืนยันตัวตนผู้ใช้
 */
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// กำหนดค่า session timeout (15 นาที)
const SESSION_IDLE_TIMEOUT = 15 * 60 * 1000; // 15 นาทีในหน่วย milliseconds

/**
 * Middleware ตรวจสอบการหมดเวลาของ Session
 * ใช้กับ route ที่ต้องมีการล็อกเอาท์อัตโนมัติเมื่อไม่มีการใช้งาน 15 นาที
 */
exports.checkSessionTimeout = (req, res, next) => {
  // ตรวจสอบว่ามี session หรือไม่
  if (!req.session || !req.session.lastActive) {
    return res.status(401).json({ message: 'กรุณาเข้าสู่ระบบก่อนใช้งาน' });
  }

  // คำนวณเวลาที่ผ่านมาตั้งแต่ครั้งสุดท้ายที่มีการใช้งาน
  const lastActive = new Date(req.session.lastActive);
  const now = new Date();
  const timeSinceLastActive = now.getTime() - lastActive.getTime();

  // ถ้าผ่านไปนานกว่า timeout ที่กำหนดให้ทำลาย session
  if (timeSinceLastActive > SESSION_IDLE_TIMEOUT) {
    req.session.destroy((err) => {
      if (err) {
        console.error('Error destroying session:', err);
      }
    });
    return res.status(401).json({ 
      message: 'เซสชันหมดอายุเนื่องจากไม่มีการใช้งานเกิน 15 นาที กรุณาเข้าสู่ระบบใหม่',
      code: 'SESSION_TIMEOUT'
    });
  }

  // อัปเดตเวลาล่าสุดที่มีการใช้งาน
  req.session.lastActive = now;
  
  // ดำเนินการต่อไปยัง middleware หรือ controller ถัดไป
  next();
};

/**
 * Middleware ตรวจสอบการยืนยันตัวตน (Authentication)
 * ใช้กับ route ที่ต้องการให้ผู้ใช้ login ก่อนเข้าถึง
 */
exports.authenticate = async (req, res, next) => {
  try {
    // ดึง token จาก header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'กรุณาเข้าสู่ระบบก่อนใช้งาน' });
    }

    // แยก token ออกจาก Bearer prefix
    const token = authHeader.split(' ')[1];
    
    // ตรวจสอบ token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // ค้นหาข้อมูลผู้ใช้
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId }
    });

    if (!user) {
      return res.status(401).json({ message: 'ข้อมูลผู้ใช้ไม่ถูกต้อง กรุณาเข้าสู่ระบบใหม่' });
    }

    // เพิ่มข้อมูลผู้ใช้ใน request สำหรับใช้ใน controller
    req.user = {
      id: user.id,
      email: user.email,
      roles: user.roles
    };

    // อัปเดต lastActive เมื่อมีการใช้งาน API
    if (req.session) {
      req.session.lastActive = new Date();
    }

    // ดำเนินการต่อไปยัง controller
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่' });
    }
    console.error('Authentication error:', error);
    return res.status(500).json({ message: 'เกิดข้อผิดพลาดในการตรวจสอบสิทธิ์' });
  }
};

/**
 * Middleware ตรวจสอบสิทธิ์ผู้ดูแลระบบ (Authorization)
 * ใช้หลังจาก authenticate middleware
 */
exports.isAdmin = (req, res, next) => {
  if (!req.user || !req.user.roles.includes('admin')) {
    return res.status(403).json({ message: 'คุณไม่มีสิทธิ์เข้าถึงส่วนนี้' });
  }
  next();
};

/**
 * Middleware ตรวจสอบสิทธิ์ผู้ดูแลระบบสูงสุด (Super Admin)
 */
exports.isSuperAdmin = (req, res, next) => {
  if (!req.user || !req.user.roles.includes('super admin')) {
    return res.status(403).json({ message: 'คุณไม่มีสิทธิ์เข้าถึงส่วนนี้ เฉพาะผู้ดูแลระบบสูงสุดเท่านั้น' });
  }
  next();
}; 