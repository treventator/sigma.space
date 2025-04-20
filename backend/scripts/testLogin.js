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

testLogin(); 