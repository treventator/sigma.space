/**
 * Controller สำหรับการจัดการผู้ใช้ (User)
 * ทุก response เป็นภาษาไทย
 */

const nodemailer = require('nodemailer');
const { PrismaClient } = require('@prisma/client');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = '7d';

// ฟังก์ชันสำหรับการสร้าง JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

// ฟังก์ชันสำหรับการสร้าง transporter ของ nodemailer
const createMailTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : 465,
    secure: true,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

/**
 * สมัครสมาชิก: รับอีเมลและรหัสผ่าน, ส่ง OTP ไปยังอีเมล
 */
exports.signup = async (req, res) => {
  try {
    const { email, password, thaiFirstName, thaiLastName } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'กรุณากรอกอีเมลและรหัสผ่าน' });
    }

    // ตรวจสอบว่ามีอีเมลนี้ในระบบแล้วหรือไม่
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({ message: 'อีเมลนี้ถูกใช้ในระบบแล้ว' });
    }

    // เข้ารหัสรหัสผ่าน
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // สร้างรหัส OTP 6 หลัก
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date();
    otpExpiry.setHours(otpExpiry.getHours() + 1); // OTP หมดอายุใน 1 ชั่วโมง

    // บันทึกข้อมูลผู้ใช้ใน Database
    const newUser = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        thaiFirstName: thaiFirstName || 'ผู้ใช้ไม่ระบุชื่อ',
        thaiLastName: thaiLastName || '',
        roles: 'user',  // Default role
        profile: `ผู้ใช้ ${email}`, // Default profile
        otp,
        otpExpiry,
        verified: false
      }
    });

    // ตรวจสอบว่ามีการตั้งค่า SMTP หรือไม่
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS || 
        process.env.SMTP_USER === 'your_email@gmail.com' || 
        process.env.SMTP_PASS === 'your_app_password_here') {
      console.warn('SMTP credentials not properly configured - skipping email, auto-verifying user');
      
      // อัปเดตสถานะผู้ใช้เป็นยืนยันแล้วในกรณีที่ SMTP ไม่ได้ตั้งค่า (สำหรับการทดสอบ)
      await prisma.user.update({
        where: { id: newUser.id },
        data: { 
          verified: true,
          otp: null,
          otpExpiry: null
        }
      });
      
      return res.status(200).json({ 
        message: 'การสมัครสมาชิกสำเร็จ (ข้ามการส่ง OTP เนื่องจากไม่ได้ตั้งค่า SMTP) คุณสามารถเข้าสู่ระบบได้ทันที',
        skipOtp: true
      });
    }

    try {
      // ส่งอีเมล OTP
      const transporter = createMailTransporter();
      await transporter.sendMail({
        from: `"Sigma Nation" <${process.env.SMTP_USER}>`,
        to: email,
        subject: 'รหัสยืนยัน OTP สำหรับสมัครสมาชิก',
        text: `รหัส OTP ของคุณคือ: ${otp}`,
      });
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
      
      // อย่าให้การสมัครล้มเหลวถ้าส่งอีเมลไม่สำเร็จ - โดยเฉพาะในการพัฒนา
      // อัปเดตสถานะผู้ใช้เป็นยืนยันแล้วเพื่อให้เข้าสู่ระบบได้ทันที (ในกรณีทดสอบ)
      await prisma.user.update({
        where: { id: newUser.id },
        data: { 
          verified: true,
          otp: null,
          otpExpiry: null
        }
      });
      
      return res.status(200).json({ 
        message: 'การสมัครสมาชิกสำเร็จ แต่มีปัญหาในการส่งอีเมล OTP คุณสามารถเข้าสู่ระบบได้ทันทีในโหมดทดสอบ',
        skipOtp: true
      });
    }

    return res.status(200).json({ 
      message: 'ได้ส่งรหัส OTP ไปที่อีเมลของคุณแล้ว กรุณาตรวจสอบอีเมลและกรอกรหัส OTP เพื่อยืนยันตัวตน',
      skipOtp: false
    });
  } catch (error) {
    console.error('Signup/OTP error:', error);
    return res.status(500).json({ message: 'เกิดข้อผิดพลาดในการสมัครสมาชิกหรือส่งอีเมล OTP' });
  }
};

/**
 * ยืนยัน OTP: รับอีเมลและรหัส OTP, ตรวจสอบและยืนยันผู้ใช้
 */
exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ message: 'กรุณากรอกอีเมลและรหัส OTP' });
    }

    // ค้นหาผู้ใช้จาก email
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return res.status(404).json({ message: 'ไม่พบผู้ใช้หรือยังไม่ได้สมัครสมาชิก' });
    }

    // ผู้ใช้ยืนยันตัวตนแล้ว
    if (user.verified) {
      return res.status(200).json({ message: 'บัญชีนี้ได้รับการยืนยันแล้ว' });
    }

    // OTP ไม่ถูกต้อง
    if (user.otp !== otp) {
      return res.status(400).json({ message: 'รหัส OTP ไม่ถูกต้อง กรุณาตรวจสอบและลองใหม่อีกครั้ง' });
    }

    // OTP หมดอายุ
    if (user.otpExpiry && new Date() > new Date(user.otpExpiry)) {
      return res.status(400).json({ message: 'รหัส OTP หมดอายุแล้ว กรุณาขอรหัส OTP ใหม่' });
    }

    // อัปเดตสถานะผู้ใช้เป็นยืนยันแล้ว
    await prisma.user.update({
      where: { email },
      data: { 
        verified: true,
        otp: null,
        otpExpiry: null
      }
    });

    return res.status(200).json({ message: 'ยืนยัน OTP สำเร็จ สามารถใช้งานระบบได้แล้ว' });
  } catch (error) {
    console.error('OTP verification error:', error);
    return res.status(500).json({ message: 'เกิดข้อผิดพลาดในการยืนยัน OTP' });
  }
};

exports.signin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'กรุณากรอกอีเมลและรหัสผ่าน' });
    }

    // ค้นหาผู้ใช้จาก email
    const user = await prisma.user.findUnique({ 
      where: { email } 
    });
    
    if (!user) {
      return res.status(401).json({ message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' });
    }

    // ตรวจสอบการยืนยันตัวตน - ยกเว้น super admin
    const isSuperAdmin = user.roles.includes('super admin');
    if (!user.verified && !isSuperAdmin) {
      return res.status(401).json({ message: 'กรุณายืนยันตัวตนผ่านอีเมลก่อนเข้าสู่ระบบ' });
    }

    // ตรวจสอบรหัสผ่าน
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' });
    }
    
    // สร้าง JWT token
    const token = generateToken(user.id);
    
    // บันทึกข้อมูลใน session
    if (req.session) {
      req.session.userId = user.id;
      req.session.email = user.email;
      req.session.lastActive = new Date();
      req.session.roles = user.roles;
    }
    
    return res.status(200).json({ 
      message: isSuperAdmin ? 'เข้าสู่ระบบสำเร็จ (Super Admin)' : 'เข้าสู่ระบบสำเร็จ', 
      token, 
      user: {
        id: user.id,
        email: user.email,
        thaiFirstName: user.thaiFirstName,
        thaiLastName: user.thaiLastName,
        roles: user.roles,
        profileImage: user.profileImage,
        points: user.points,
        isSuperAdmin
      }
    });
  } catch (error) {
    console.error('Signin error:', error);
    return res.status(500).json({ message: 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ' });
  }
};

// @desc    Get user profile by ID
// @route   GET /api/users/profile/:userId
// @access  Private (Requires authentication and session check)
exports.getProfile = async (req, res) => {
  try {
    const { userId } = req.params; // Get userId from params
    const requestingUserId = req.user.id; // Get userId from authenticated user

    // Users can only view their own profile, unless they are an admin (implement admin check if needed)
    if (userId !== requestingUserId /* && !req.user.isAdmin */) { 
      return res.status(403).json({ message: 'คุณไม่มีสิทธิ์ดูโปรไฟล์นี้' });
    }
    
    const user = await prisma.user.findUnique({ 
      where: { id: userId },
      // Select fields to return - DO NOT return password, otp, tokens
      select: {
          id: true,
          email: true,
          thaiFirstName: true,
          thaiLastName: true,
          profile: true,
          roles: true,
          verified: true,
          profileImage: true,
          phoneNumber: true,
          address: true,
          bio: true,
          points: true, // Include user points
          createdAt: true,
          updatedAt: true
          // Consider adding counts or brief summaries of related data if needed
          // e.g., _count: { select: { goals: true, habits: true } } 
      }
    });

    if (!user) {
      return res.status(404).json({ message: 'ไม่พบผู้ใช้งาน' });
    }

    res.status(200).json({ 
      success: true, 
      message: 'ข้อมูลโปรไฟล์', 
      data: user 
    });

  } catch (error) {
    console.error('Get Profile error:', error);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการดึงข้อมูลโปรไฟล์' });
  }
};

// เปลี่ยนรหัสผ่าน
exports.changePassword = async (req, res) => {
  try {
    const { userId, currentPassword, newPassword } = req.body;
    
    // ตรวจสอบข้อมูลที่จำเป็น
    if (!userId || !currentPassword || !newPassword) {
      return res.status(400).json({ message: 'กรุณากรอกข้อมูลให้ครบถ้วน' });
    }
    
    // ดึงข้อมูลผู้ใช้
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ message: 'ไม่พบผู้ใช้' });
    }
    
    // ตรวจสอบรหัสผ่านปัจจุบัน
    const isValidPassword = await bcrypt.compare(currentPassword, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'รหัสผ่านปัจจุบันไม่ถูกต้อง' });
    }
    
    // เข้ารหัสรหัสผ่านใหม่
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    // อัปเดตรหัสผ่าน
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword }
    });
    
    return res.status(200).json({ message: 'เปลี่ยนรหัสผ่านสำเร็จ' });
  } catch (error) {
    console.error('Change password error:', error);
    return res.status(500).json({ message: 'เกิดข้อผิดพลาดในการเปลี่ยนรหัสผ่าน' });
  }
};

// ลืมรหัสผ่าน: สร้าง token และส่งอีเมลรีเซ็ตรหัสผ่าน
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'กรุณากรอกอีเมล' });
    }

    // ค้นหาผู้ใช้จาก email
    const user = await prisma.user.findUnique({
      where: { email }
    });

    // ไม่พบผู้ใช้
    if (!user) {
      return res.status(404).json({ message: 'ไม่พบบัญชีผู้ใช้ที่ใช้อีเมลนี้' });
    }

    // สร้าง token สำหรับรีเซ็ตรหัสผ่าน
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');

    // กำหนดเวลาหมดอายุของ token (1 ชั่วโมง)
    const resetTokenExpiry = new Date();
    resetTokenExpiry.setHours(resetTokenExpiry.getHours() + 1);

    // บันทึก token ลงในฐานข้อมูล
    await prisma.user.update({
      where: { email },
      data: {
        resetPasswordToken: resetTokenHash,
        resetPasswordExpiry: resetTokenExpiry
      }
    });

    // สร้าง URL สำหรับรีเซ็ตรหัสผ่าน
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;

    // ส่งอีเมลรีเซ็ตรหัสผ่าน
    const transporter = createMailTransporter();
    await transporter.sendMail({
      from: `"Sigma Nation" <${process.env.SMTP_USER}>`,
      to: email,
      subject: 'รีเซ็ตรหัสผ่าน Sigma Nation',
      html: `
        <p>คุณได้ขอรีเซ็ตรหัสผ่านสำหรับบัญชี Sigma Nation ของคุณ</p>
        <p>กรุณาคลิกที่ลิงก์ด้านล่างเพื่อรีเซ็ตรหัสผ่าน:</p>
        <p><a href="${resetUrl}" target="_blank">รีเซ็ตรหัสผ่าน</a></p>
        <p>ลิงก์นี้จะหมดอายุใน 1 ชั่วโมงหลังจากได้รับอีเมลนี้</p>
        <p>หากคุณไม่ได้ขอรีเซ็ตรหัสผ่าน โปรดละเลยอีเมลนี้</p>
      `
    });

    return res.status(200).json({ message: 'ส่งอีเมลรีเซ็ตรหัสผ่านเรียบร้อยแล้ว กรุณาตรวจสอบอีเมลของคุณ' });
  } catch (error) {
    console.error('Forgot password error:', error);
    return res.status(500).json({ message: 'เกิดข้อผิดพลาดในการส่งอีเมลรีเซ็ตรหัสผ่าน' });
  }
};

// ตรวจสอบ token รีเซ็ตรหัสผ่าน
exports.verifyResetToken = async (req, res) => {
  try {
    const { token } = req.params;
    if (!token) {
      return res.status(400).json({ message: 'Token ไม่ถูกต้อง' });
    }

    // แปลง token
    const resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');

    // ค้นหาผู้ใช้จาก token
    const user = await prisma.user.findFirst({
      where: {
        resetPasswordToken: resetTokenHash,
        resetPasswordExpiry: {
          gt: new Date() // ตรวจสอบว่า token ยังไม่หมดอายุ
        }
      }
    });

    // ไม่พบผู้ใช้หรือ token หมดอายุ
    if (!user) {
      return res.status(400).json({ message: 'Token ไม่ถูกต้องหรือหมดอายุแล้ว' });
    }

    return res.status(200).json({ message: 'Token ถูกต้อง', userId: user.id });
  } catch (error) {
    console.error('Verify reset token error:', error);
    return res.status(500).json({ message: 'เกิดข้อผิดพลาดในการตรวจสอบ token' });
  }
};

// รีเซ็ตรหัสผ่าน
exports.resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!token || !password) {
      return res.status(400).json({ message: 'กรุณาระบุ token และรหัสผ่านใหม่' });
    }

    // แปลง token
    const resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');

    // ค้นหาผู้ใช้จาก token
    const user = await prisma.user.findFirst({
      where: {
        resetPasswordToken: resetTokenHash,
        resetPasswordExpiry: {
          gt: new Date() // ตรวจสอบว่า token ยังไม่หมดอายุ
        }
      }
    });

    // ไม่พบผู้ใช้หรือ token หมดอายุ
    if (!user) {
      return res.status(400).json({ message: 'Token ไม่ถูกต้องหรือหมดอายุแล้ว' });
    }

    // เข้ารหัสรหัสผ่านใหม่
    const hashedPassword = await bcrypt.hash(password, 10);

    // อัปเดตรหัสผ่านและล้าง token
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetPasswordToken: null,
        resetPasswordExpiry: null
      }
    });

    return res.status(200).json({ message: 'รีเซ็ตรหัสผ่านสำเร็จ คุณสามารถใช้รหัสผ่านใหม่เพื่อเข้าสู่ระบบได้แล้ว' });
  } catch (error) {
    console.error('Reset password error:', error);
    return res.status(500).json({ message: 'เกิดข้อผิดพลาดในการรีเซ็ตรหัสผ่าน' });
  }
};

// อัปเดตข้อมูลโปรไฟล์
exports.updateProfile = async (req, res) => {
  try {
    const { userId } = req.params;
    const { thaiFirstName, thaiLastName, phoneNumber, address, bio } = req.body;

    // ค้นหาผู้ใช้
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return res.status(404).json({ message: 'ไม่พบผู้ใช้' });
    }

    // ตรวจสอบว่าผู้ใช้ที่ร้องขอคือเจ้าของบัญชีหรือไม่
    if (req.user.id !== userId) {
      return res.status(403).json({ message: 'คุณไม่มีสิทธิ์แก้ไขข้อมูลผู้ใช้นี้' });
    }

    // อัปเดตข้อมูลโปรไฟล์
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        thaiFirstName: thaiFirstName || user.thaiFirstName,
        thaiLastName: thaiLastName || user.thaiLastName,
        phoneNumber,
        address,
        bio,
        profile: `ผู้ใช้ ${thaiFirstName || user.thaiFirstName}`
      }
    });

    return res.status(200).json({ 
      message: 'อัปเดตข้อมูลโปรไฟล์สำเร็จ',
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        firstName: updatedUser.thaiFirstName,
        lastName: updatedUser.thaiLastName,
        phoneNumber: updatedUser.phoneNumber,
        address: updatedUser.address,
        bio: updatedUser.bio,
        profileImage: updatedUser.profileImage
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    return res.status(500).json({ message: 'เกิดข้อผิดพลาดในการอัปเดตข้อมูลโปรไฟล์' });
  }
};

// อัปโหลดรูปโปรไฟล์
exports.uploadProfileImage = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // ตรวจสอบว่ามีไฟล์อัปโหลดหรือไม่
    if (!req.file) {
      return res.status(400).json({ message: 'กรุณาเลือกรูปภาพ' });
    }

    // ค้นหาผู้ใช้
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return res.status(404).json({ message: 'ไม่พบผู้ใช้' });
    }

    // ตรวจสอบว่าผู้ใช้ที่ร้องขอคือเจ้าของบัญชีหรือไม่
    if (req.user.id !== userId) {
      return res.status(403).json({ message: 'คุณไม่มีสิทธิ์แก้ไขข้อมูลผู้ใช้นี้' });
    }

    // ในกรณีที่มีการอัปโหลดไฟล์ผ่าน middleware (เช่น multer) เราจะได้ข้อมูลไฟล์ใน req.file
    const profileImageUrl = req.file.path; // หรือ URL ที่ได้จากการอัปโหลด (ขึ้นอยู่กับการตั้งค่า)

    // อัปเดตข้อมูลรูปโปรไฟล์
    await prisma.user.update({
      where: { id: userId },
      data: {
        profileImage: profileImageUrl
      }
    });

    return res.status(200).json({ 
      message: 'อัปโหลดรูปโปรไฟล์สำเร็จ',
      profileImage: profileImageUrl
    });
  } catch (error) {
    console.error('Upload profile image error:', error);
    return res.status(500).json({ message: 'เกิดข้อผิดพลาดในการอัปโหลดรูปโปรไฟล์' });
  }
};

// ดึงข้อมูลผู้ใช้ทั้งหมด (สำหรับผู้ดูแลระบบ)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        thaiFirstName: true,
        thaiLastName: true,
        roles: true,
        verified: true,
        profileImage: true,
        createdAt: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return res.status(200).json(users);
  } catch (error) {
    console.error('Get all users error:', error);
    return res.status(500).json({ message: 'เกิดข้อผิดพลาดในการดึงข้อมูลผู้ใช้' });
  }
};

// อัปเดตบทบาทผู้ใช้ (สำหรับผู้ดูแลระบบ)
exports.updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { roles } = req.body;

    if (!roles) {
      return res.status(400).json({ message: 'กรุณาระบุบทบาทของผู้ใช้' });
    }

    // ค้นหาผู้ใช้
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return res.status(404).json({ message: 'ไม่พบผู้ใช้' });
    }

    // อัปเดตบทบาทผู้ใช้
    await prisma.user.update({
      where: { id: userId },
      data: {
        roles
      }
    });

    return res.status(200).json({ message: 'อัปเดตบทบาทผู้ใช้สำเร็จ' });
  } catch (error) {
    console.error('Update user role error:', error);
    return res.status(500).json({ message: 'เกิดข้อผิดพลาดในการอัปเดตบทบาทผู้ใช้' });
  }
};

/**
 * ดึงข้อมูลรางวัลและคะแนนสะสมของผู้ใช้
 */
exports.getRewards = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // ดึงข้อมูลคะแนนสะสมของผู้ใช้
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { rewardPoints: true }
    });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบผู้ใช้'
      });
    }
    
    // ดึงประวัติรางวัลทั้งหมดของผู้ใช้ ทั้งจาก goals, challenges และอื่นๆ
    const rewardHistory = await prisma.rewardHistory.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
    
    return res.status(200).json({
      success: true,
      message: 'ดึงข้อมูลรางวัลสำเร็จ',
      data: {
        totalRewards: user.rewardPoints,
        rewardHistory
      }
    });
  } catch (error) {
    console.error('Error getting rewards:', error);
    return res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูลรางวัล',
      error: error.message
    });
  }
};

module.exports = exports;