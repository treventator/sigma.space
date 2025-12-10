# Backend (Sixma SaaS - ภาษาไทย)

ไดเรกทอรีนี้ประกอบด้วย Backend Application (Node.js/Express) สำหรับโครงการ Sixma SaaS ทำหน้าที่จัดการ API requests, Business Logic, การติดต่อฐานข้อมูล, และการยืนยันตัวตน

## Tech Stack & Libraries หลัก

*   **Framework:** Express.js
*   **Language:** JavaScript (Node.js)
*   **Database:** PostgreSQL
*   **ORM:** Prisma
*   **Authentication:** JSON Web Tokens (JWT) (`jsonwebtoken`), การ Hashing รหัสผ่าน (`bcrypt`)
*   **Email:** Nodemailer (สำหรับ OTP และการรีเซ็ตรหัสผ่าน)
*   **Middleware:** CORS, Custom Auth Middleware
*   **Validation:** การตรวจสอบความถูกต้องเบื้องต้นภายใน Controllers (สามารถปรับปรุงได้ด้วย Libraries เช่น Joi หรือ express-validator หากต้องการ)
*   **อื่นๆ:** `crypto` (สำหรับสร้าง Token รีเซ็ตรหัสผ่าน)

## โครงสร้างโฟลเดอร์

*   `prisma/`: ประกอบด้วย Prisma schema (`schema.prisma`), migrations, และอาจจะมี seed scripts.
*   `src/`: ไดเรกทอรีหลักของ Source Code.
    *   `controllers/`: จัดการ Logic สำหรับ Request ที่เข้ามาจาก Routes (เช่น `usersController.js`, `ideasController.js`) และติดต่อกับ Prisma Client.
    *   `middlewares/`: ประกอบด้วย Express Middleware Functions, โดยเฉพาะสำหรับการยืนยันตัวตน (`auth.js`) และการจัดการ Session.
    *   `routes/`: กำหนด API Endpoints และเชื่อมโยงไปยัง Controller Functions (เช่น `users.js`, `ideas.js`).
    *   `config/` (Optional): ไฟล์ Configuration (เช่น การตั้งค่า Database ถ้าไม่ได้ใช้ Env ของ Prisma โดยตรง).
    *   `utils/` (Optional): Utility Functions (เช่น Helpers สำหรับส่งอีเมล, สร้าง Token).
    *   `server.js` หรือ `index.js` (หรือชื่อคล้ายกัน): Entry point หลักของ Application, ตั้งค่า Express server, middleware, และ routes.
*   `.env`: **ไฟล์สำคัญมาก** สำหรับเก็บ Environment Variables (Database URL, JWT Secret, SMTP credentials). **ห้าม Commit ไฟล์นี้เข้า Version Control.**
*   `package.json`: Dependencies และ Scripts ของโปรเจกต์.
*   `package-lock.json`: เวอร์ชันที่แน่นอนของ Dependencies.
*   `Dockerfile`: คำสั่งสำหรับ Build Docker image สำหรับ Backend service.
*   `docker-entrypoint.sh`: Script ที่ทำงานเมื่อ Docker container เริ่มต้น, มักใช้สำหรับรัน Migrations ก่อนเริ่ม Server.

## ฟีเจอร์หลัก & API Endpoints

(หมายเหตุ: อ้างอิงจาก Controllers และ Routes ที่พบ Prefix เช่น `/api` ขึ้นอยู่กับการตั้งค่า Server)

*   **Authentication (Routes `/users` หรือ `/auth`):**
    *   `POST /signup`: สมัครสมาชิกผู้ใช้ใหม่, ส่ง OTP.
    *   `POST /verify-otp`: ยืนยันอีเมลด้วย OTP.
    *   `POST /signin`: ล็อกอินผู้ใช้, คืนค่า JWT และข้อมูลผู้ใช้ (รวมถึงคะแนน).
    *   `POST /forgot-password`: ส่งอีเมลรีเซ็ตรหัสผ่าน.
    *   `GET /reset-password/:token`: ตรวจสอบ Token รีเซ็ตรหัสผ่าน.
    *   `POST /reset-password/:token`: รีเซ็ตรหัสผ่านด้วย Token ที่ถูกต้อง.
    *   `POST /session/keep-alive`: Endpoint ให้ Frontend เรียกเป็นระยะเพื่อรักษา Session (ส่วนหนึ่งของ Idle Timeout).
*   **Users (Routes `/users`):**
    *   `GET /profile/:userId`: ดึงข้อมูลโปรไฟล์ผู้ใช้ (ต้อง Login).
    *   `PUT /profile/:userId`: อัปเดตข้อมูลโปรไฟล์ผู้ใช้ (ต้อง Login).
    *   `POST /profile/image/:userId`: อัปโหลดรูปโปรไฟล์ (ต้อง Login, น่าจะใช้ Middleware `multer` - ไม่ได้เพิ่มโดยตรงแต่เป็นวิธีทั่วไป).
    *   `PUT /password`: เปลี่ยนรหัสผ่านผู้ใช้ (ต้อง Login).
    *   `GET /` (Admin): ดึงข้อมูลผู้ใช้ทั้งหมด.
    *   `PUT /role/:userId` (Admin): อัปเดตบทบาทผู้ใช้.
*   **Ideas (Routes `/ideas`):**
    *   `POST /`: สร้างไอเดียใหม่ (+5 คะแนน).
    *   `GET /`: ดึงไอเดียทั้งหมด (ต้อง Login).
    *   `GET /:id`: ดึงไอเดียเฉพาะ (ต้อง Login).
    *   `PUT /:id`: อัปเดตไอเดีย (ต้อง Login).
    *   `DELETE /:id`: ลบไอเดีย (ต้อง Login).
    *   `POST /:id/share`: แชร์ไอเดีย, สร้างโพสต์ใน Community, มอบคะแนน (+10).
*   **Rewards (Routes `/users` หรือ `/rewards`):**
    *   `GET /rewards`: ดึงคะแนนรวมและประวัติรางวัลของผู้ใช้.
*   **(อาจมีตาม Schema):** Endpoints สำหรับ Goals, Habits, Finance Entries, Community Posts, Challenges, Mentorships, Resources.

## Environment Variables (`.env`)

ไฟล์นี้สำคัญมากและต้องสร้างไว้ที่ Root ของ `backend/` ควรกำหนดค่า:

*   `DATABASE_URL`: Connection string สำหรับฐานข้อมูล PostgreSQL (เช่น `postgresql://user:password@host:port/database?schema=public`).
*   `JWT_SECRET`: Secret key ที่แข็งแกร่งสำหรับ Sign JWT tokens.
*   `JWT_EXPIRES_IN`: เวลาหมดอายุของ Token (เช่น `7d`, `1h`).
*   `SMTP_HOST`: Hostname ของ SMTP server (เช่น `smtp.gmail.com`).
*   `SMTP_PORT`: Port ของ SMTP server (เช่น `465` สำหรับ SSL, `587` สำหรับ TLS).
*   `SMTP_USER`: Username สำหรับ SMTP authentication.
*   `SMTP_PASS`: Password (หรือ App Password สำหรับบริการอย่าง Gmail) สำหรับ SMTP authentication.
*   `FRONTEND_URL` (Optional แต่แนะนำ): Base URL ของ Frontend application, ใช้สำหรับสร้างลิงก์ในอีเมล (เช่น การรีเซ็ตรหัสผ่าน).

## Database Migrations

Prisma จัดการ Database Migrations.

*   **สร้าง Migration ใหม่หลังจากแก้ไข Schema:**
    ```bash
    npx prisma migrate dev --name your_migration_name
    # หรือใช้ผ่าน Docker Compose:
    # docker-compose run --rm backend npx prisma migrate dev --name your_migration_name
    ```
*   **Apply Migrations (โดยทั่วไปใช้ใน Deployment หรือ Entrypoint script):**
    ```bash
    npx prisma migrate deploy
    # หรือใช้ผ่าน Docker Compose:
    # docker-compose run --rm backend npx prisma migrate deploy
    ```

## การรันบนเครื่อง (Development)

แม้ว่า Docker จะเป็นวิธีหลัก แต่คุณสามารถรัน Backend แบบ Standalone ได้:

1.  ตรวจสอบให้แน่ใจว่า PostgreSQL ทำงานและเข้าถึงได้.
2.  สร้างไฟล์ `.env` พร้อม Variables ที่จำเป็น.
3.  ไปที่ไดเรกทอรี `backend/`.
4.  ติดตั้ง Dependencies: `npm install`
5.  Apply Migrations: `npx prisma migrate dev`
6.  Generate Prisma Client: `npx prisma generate`
7.  Start Server: `npm run dev` (หรือ `npm start` ขึ้นอยู่กับ Scripts ใน `package.json`). 