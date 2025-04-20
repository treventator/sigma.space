/**
 * สคริปต์ตรวจสอบข้อมูลผู้ใช้ในฐานข้อมูล
 */
const { Client } = require('pg');

// อีเมลที่ต้องการตรวจสอบ
const email = 'superadmin@example.com';

async function main() {
  // สร้าง client สำหรับเชื่อมต่อ PostgreSQL
  const client = new Client({
    host: 'localhost',
    port: 5432,
    user: 'sigma',
    password: 'sigma_password',
    database: 'sigma_db'
  });

  try {
    // เชื่อมต่อกับฐานข้อมูล
    await client.connect();
    console.log('เชื่อมต่อกับฐานข้อมูล PostgreSQL สำเร็จ');

    // ค้นหาข้อมูลผู้ใช้
    const query = 'SELECT id, email, "thaiFirstName", "thaiLastName", roles, verified FROM "User" WHERE email = $1';
    const result = await client.query(query, [email]);

    if (result.rows.length === 0) {
      console.log(`ไม่พบผู้ใช้ที่มีอีเมล ${email}`);
    } else {
      console.log('พบข้อมูลผู้ใช้:');
      console.log(JSON.stringify(result.rows[0], null, 2));
    }
  } catch (error) {
    console.error('เกิดข้อผิดพลาด:', error);
  } finally {
    // ปิดการเชื่อมต่อ
    await client.end();
    console.log('ปิดการเชื่อมต่อกับฐานข้อมูล');
  }
}

main(); 