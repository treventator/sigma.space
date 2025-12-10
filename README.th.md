# โครงการ Sixma SaaS (เวอร์ชันภาษาไทย)

โครงการนี้เป็นเว็บแอปพลิเคชันที่สร้างขึ้นด้วยเทคโนโลยีสมัยใหม่ มุ่งเน้นการพัฒนาตนเองและการจัดการไอเดีย โดยผสมผสานแนวคิด Gamification, PARA Method, และ CODE Method เข้าไว้ด้วยกัน

## เทคโนโลยีที่ใช้

*   **Frontend:** Next.js (React Framework), TypeScript, SCSS Modules, Framer Motion
*   **Backend:** Node.js, Express.js, Prisma (ORM), PostgreSQL
*   **Authentication:** JWT, การยืนยันตัวตนผ่าน OTP ทางอีเมล
*   **Containerization:** Docker, Docker Compose

## ฟีเจอร์ที่พัฒนาแล้ว

### หน้า Landing Page

*   ส่วน Hero พร้อมวิดีโอพื้นหลัง
*   แอนิเมชันข้อความแนวตั้ง ("SIXMA", "ALPHA") ที่ทำงานเมื่อเลื่อนหน้าเว็บ (Scroll-triggered) โดยใช้ Framer Motion
*   ส่วนแสดงจุดเด่นและคติประจำใจ (Motto)

### การจัดการไอเดีย (หน้า `/ideas`)

*   **CRUD Operations:** สร้าง, อ่าน, แก้ไข, ลบไอเดีย
*   **รองรับ Markdown:**
    *   เขียนรายละเอียดไอเดียด้วย Markdown syntax
    *   แสดงตัวอย่าง (Preview) แบบ Split View ขณะแก้ไข Markdown แบบ Real-time
    *   แสดงผล Markdown ที่เรนเดอร์แล้วบนการ์ดไอเดีย
*   **การบูรณาการ PARA Method:**
    *   จัดหมวดหมู่ไอเดียเป็น Projects, Areas, Resources, Archives ผ่าน Dropdown ในฟอร์ม
    *   แสดง Tag หมวดหมู่ PARA บนการ์ดไอเดีย
    *   กรองไอเดียตามหมวดหมู่ PARA
*   **การปรับปรุง UI/UX:**
    *   ค้นหาไอเดียตามชื่อเรื่องหรือรายละเอียด
    *   เรียงลำดับไอเดียตามวันที่สร้าง, วันที่แก้ไขล่าสุด, หรือชื่อเรื่อง (น้อยไปมาก/มากไปน้อย)
    *   Layout แบบการ์ดที่ทันสมัยสำหรับแสดงไอเดีย
*   **Gamification:**
    *   แสดงคะแนนรวมของผู้ใช้ (ใช้ร่วมกับระบบ Reward)
    *   แสดงจำนวนไอเดียทั้งหมดของผู้ใช้
    *   มอบป้ายสถานะ (Badges) ตามเงื่อนไข:
        *   จำนวนไอเดียที่สร้าง (เช่น 1, 5, 10, 25 ไอเดีย)
        *   การสร้างไอเดียครบทุกหมวดหมู่ PARA (อย่างน้อยหมวดหมู่ละ 1 ไอเดีย)
    *   แสดงป้ายสถานะที่ได้รับ
    *   แสดงแถบความคืบหน้า (Progress Bar) สำหรับป้ายสถานะถัดไป (ตามจำนวนไอเดีย)
    *   มอบคะแนน (+5) เมื่อสร้างไอเดียใหม่
    *   มอบคะแนน (+10) เมื่อแชร์ไอเดีย
*   **CODE Method (Express):**
    *   ปุ่ม "แชร์" บนการ์ดไอเดีย
    *   การแชร์จะบันทึกเวลาที่แชร์ (`sharedAt`), มอบคะแนน, และสร้างโพสต์ที่เชื่อมโยงกับไอเดียนั้นในส่วน Community (ถ้ามี) โดยอัตโนมัติ
*   **CODE Method (Distill):**
    *   เพิ่มช่อง "สรุป" (Summary) สำหรับไอเดีย (เป็น Optional)

### อื่นๆ

*   ระบบยืนยันตัวตนผู้ใช้ (สมัครสมาชิกพร้อม OTP, เข้าสู่ระบบ, รีเซ็ตรหัสผ่าน)
*   การจัดการ Session พร้อม Timeout เมื่อไม่มีการใช้งาน และ Keep-alive
*   การแสดงผลโปรไฟล์ผู้ใช้เบื้องต้น (รวมคะแนน)

## โครงสร้างโปรเจกต์

```
/
├── backend/        # Backend (Node.js/Express)
│   ├── prisma/       # Schema และ Migrations ของ Prisma
│   ├── src/
│   │   ├── controllers/ # Logic ของ API
│   │   ├── middlewares/ # Middleware (Auth, etc.)
│   │   ├── routes/      # Routes ของ API
│   │   └── ...        # การตั้งค่า Server, Utilities
│   ├── .env          # Environment Variables (DB URL, JWT Secret, SMTP)
│   ├── Dockerfile
│   └── package.json
├── frontend/       # Frontend (Next.js)
│   ├── public/       # ไฟล์ Static (รูปภาพ, วิดีโอ)
│   ├── src/
│   │   ├── app/         # Pages (App Router)
│   │   ├── components/  # Components ที่ใช้ซ้ำ
│   │   ├── contexts/    # React Context (Auth)
│   │   ├── styles/      # Global Styles (ถ้ามี)
│   │   └── ...        # Types, Utilities
│   ├── .env.local    # Environment Variables ของ Frontend
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml # การตั้งค่า Docker Compose
└── README.md          # README หลัก (ภาษาอังกฤษ)
└── README.th.md       # README นี้ (ภาษาไทย)
```

## การติดตั้งและใช้งาน

1.  **สิ่งที่ต้องมี:** ติดตั้ง Docker และ Docker Compose
2.  **Environment Variables:**
    *   สร้างไฟล์ `.env` ในไดเรกทอรี `backend/` (อ้างอิงจาก `.env.example` ถ้ามี หรือตั้งค่า `DATABASE_URL`, `JWT_SECRET`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`)
    *   สร้างไฟล์ `.env.local` ในไดเรกทอรี `frontend/` หากจำเป็นสำหรับตัวแปรเฉพาะของ Frontend (เช่น `NEXT_PUBLIC_API_URL`)
3.  **Build Docker Images:**
    ```bash
    docker-compose build
    ```
    *(ใช้ `--no-cache` หากต้องการบังคับ Build ใหม่ทั้งหมด)*
4.  **Run Database Migrations (ครั้งแรก หรือหลังแก้ไข Schema):**
    *(ตรวจสอบให้แน่ใจว่า Service ของ Database ทำงานอยู่ อาจจะต้องรัน `docker-compose up -d db` ก่อน)*
    ```bash
    docker-compose run --rm backend npx prisma migrate deploy
    # หรือสำหรับ Development:
    # docker-compose run --rm backend npx prisma migrate dev
    ```
5.  **Start Services:**
    ```bash
    docker-compose up -d
    ```
6.  **ดู Logs:**
    ```bash
    docker-compose logs -f
    ```
7.  **เข้าถึงแอปพลิเคชัน:**
    *   Frontend: `http://localhost:3000` (หรือตามที่ตั้งค่า)
    *   Backend API: ปกติไม่ได้เข้าถึงโดยตรง แต่อาจจะอยู่ที่ `http://localhost:5000` (หรือตามที่ตั้งค่า)

## การหยุด Services

```bash
docker-compose down
``` 