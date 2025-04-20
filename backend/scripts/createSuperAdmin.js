/**
 * สคริปต์สำหรับสร้าง Superadmin (ไม่ต้องใช้ Prisma Client)
 * ใช้วิธีการเชื่อมต่อฐานข้อมูล PostgreSQL โดยตรง
 */
const { Client } = require('pg');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

// ข้อมูล Super Admin
const adminEmail = 'superadmin@example.com';
const adminPassword = 'Admin@123456';
const thaiFirstName = 'แอดมิน';
const thaiLastName = 'ซิกม่า';

async function main() {
  // สร้าง client สำหรับเชื่อมต่อ PostgreSQL
  const client = new Client({
    host: 'db',
    port: 5432,
    user: 'postgres',
    password: 'postgres',
    database: 'sigma_db'
  });

  try {
    // เชื่อมต่อกับฐานข้อมูล
    await client.connect();
    console.log('เชื่อมต่อกับฐานข้อมูล PostgreSQL สำเร็จ');

    // ตรวจสอบว่ามีผู้ใช้รายนี้อยู่แล้วหรือไม่
    const checkUserQuery = 'SELECT * FROM "User" WHERE email = $1';
    const checkResult = await client.query(checkUserQuery, [adminEmail]);

    if (checkResult.rows.length > 0) {
      console.log('มีผู้ใช้อีเมลนี้อยู่แล้ว กำลังอัปเดตเป็น Super Admin...');
      
      // อัปเดต User ที่มีอยู่แล้วให้เป็น Super Admin
      const updateQuery = 'UPDATE "User" SET roles = $1 WHERE email = $2';
      await client.query(updateQuery, ['super admin', adminEmail]);
      
      console.log('อัปเดตบทบาทเป็น Super Admin สำเร็จ');
    } else {
      console.log('กำลังสร้างบัญชี Super Admin...');
      
      // เข้ารหัสรหัสผ่าน
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      const userId = crypto.randomUUID();
      
      // สร้างผู้ใช้ใหม่
      const insertQuery = `
        INSERT INTO "User" (
          id, 
          email, 
          password, 
          "thaiFirstName", 
          "thaiLastName", 
          roles, 
          profile, 
          verified, 
          "createdAt", 
          "updatedAt"
        ) 
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      `;
      
      const now = new Date();
      
      await client.query(insertQuery, [
        userId,
        adminEmail,
        hashedPassword,
        thaiFirstName,
        thaiLastName,
        'super admin',
        'ซูเปอร์แอดมิน',
        true,
        now,
        now
      ]);
      
      console.log('สร้าง Super Admin สำเร็จ');
    }
    
    console.log('----------');
    console.log('รายละเอียดบัญชี Super Admin:');
    console.log('อีเมล:', adminEmail);
    console.log('รหัสผ่าน:', adminPassword);
    console.log('----------');
    console.log('กรุณาเข้าสู่ระบบด้วยข้อมูลนี้และเปลี่ยนรหัสผ่านทันที');
    
  } catch (error) {
    console.error('เกิดข้อผิดพลาด:', error);
  } finally {
    // ปิดการเชื่อมต่อ
    await client.end();
    console.log('ปิดการเชื่อมต่อกับฐานข้อมูล');
  }
}

main(); 