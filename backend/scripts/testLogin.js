const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = '7d';

// ฟังก์ชันสำหรับการสร้าง JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

async function testLogin() {
  try {
    const email = 'admin@example.com';
    const password = 'NewPassword123!';
    
    // ค้นหาผู้ใช้จาก email
    const user = await prisma.user.findUnique({ 
      where: { email } 
    });
    
    console.log('User found:', user ? 'Yes' : 'No');
    
    if (!user) {
      console.log('User not found');
      return;
    }

    console.log('User verified:', user.verified);

    // ตรวจสอบรหัสผ่าน
    const isValidPassword = await bcrypt.compare(password, user.password);
    console.log('Password valid:', isValidPassword);
    
    if (!isValidPassword) {
      console.log('Invalid password');
      return;
    }
    
    console.log('Login successful!');
    console.log('User details:', {
      id: user.id,
      email: user.email,
      thaiFirstName: user.thaiFirstName,
      thaiLastName: user.thaiLastName,
      roles: user.roles
    });
    
  } catch (error) {
    console.error('Test login error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// ตัวอย่างฟังก์ชันทดสอบการสมัครสมาชิก (mock)
async function testRegister() {
  try {
    const email = 'newuser@example.com';
    const password = 'TestPassword123!';
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        verified: false
      }
    });
    console.log('Register success:', user.email);
    // mock: ส่ง OTP (ไม่ต้องเชื่อม SMTP จริง)
    console.log('Mock send OTP to:', user.email);
    // ลบ user หลังทดสอบ
    await prisma.user.delete({ where: { email } });
  } catch (error) {
    if (error.code === 'P2002') {
      console.log('User already exists');
    } else {
      console.error('Test register error:', error);
    }
  }
}

// ตัวอย่างฟังก์ชันทดสอบรีเซ็ตรหัสผ่าน (mock)
async function testResetPassword() {
  try {
    const email = 'admin@example.com';
    const newPassword = 'ResetPassword123!';
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const user = await prisma.user.update({
      where: { email },
      data: { password: hashedPassword }
    });
    console.log('Reset password success for:', user.email);
    // mock: ส่งอีเมลแจ้งเตือน (ไม่ต้องเชื่อม SMTP จริง)
    console.log('Mock send reset email to:', user.email);
  } catch (error) {
    console.error('Test reset password error:', error);
  }
}

testLogin(); 