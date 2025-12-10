# 🐺 Sigma Space - แพลตฟอร์มพัฒนาตนเอง

> **"Walk Alone. Build in Silence. Rise in Power."**

แพลตฟอร์ม SaaS สำหรับพัฒนาตนเองแบบ Sigma Male / Lone Wolf - เน้นการติดตามเป้าหมาย, สร้างนิสัยดี, จัดการไอเดีย พร้อมระบบ Gamification

---

## 📦 สิ่งที่ต้องมีก่อนเริ่ม

| เครื่องมือ | เวอร์ชัน |
|-----------|---------|
| Docker | 20.10+ |
| Docker Compose | 2.0+ |
| Node.js (สำหรับ dev) | 18+ |

---

## 🚀 Quick Start (เริ่มใช้งานใน 5 นาที)

### ขั้นตอนที่ 1: Clone โปรเจกต์

```bash
git clone https://github.com/treventator/sigma.space.git
cd sigma.space
```

### ขั้นตอนที่ 2: สร้างไฟล์ Environment

**สร้างไฟล์ `.env` ที่ root directory:**

```bash
# Database
DATABASE_URL=postgresql://sigma:sigma123@db:5432/sigmadb
DATABASE_HOST=db
DATABASE_PORT=5432
DATABASE_USER=sigma
DATABASE_PASSWORD=sigma123
DATABASE_NAME=sigmadb

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRES_IN=7d

# SMTP (สำหรับส่ง OTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Super Admin
SUPER_ADMIN_EMAIL=admin@sigma.space
SUPER_ADMIN_PASSWORD=AdminSecretPass123
SUPER_ADMIN_FIRST_NAME=ผู้ดูแล
SUPER_ADMIN_LAST_NAME=ระบบ

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WEBSITE_URL=http://localhost:3000
```

**สร้างไฟล์ `frontend/.env.local`:**

```bash
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### ขั้นตอนที่ 3: Build และ Start

```bash
# Build images
docker-compose build

# Start ทุก services
docker-compose up -d

# ดู logs
docker-compose logs -f
```

### ขั้นตอนที่ 4: เข้าใช้งาน

| Service | URL |
|---------|-----|
| 🌐 Frontend | http://localhost:3000 |
| ⚡ Backend API | http://localhost:3001 |
| 🗄️ Database | localhost:5432 |

---

## 🏗️ โครงสร้างโปรเจกต์

```
sigma.space/
├── backend/                 # Node.js + Express API
│   ├── prisma/
│   │   ├── schema.prisma    # Database schema (12 models)
│   │   └── migrations/      # Migration history
│   └── src/
│       ├── controllers/     # Business logic
│       ├── routes/          # API endpoints
│       └── middlewares/     # Auth, etc.
│
├── frontend/                # Next.js 15 App
│   └── src/
│       ├── app/             # Pages (App Router)
│       ├── components/      # React components
│       ├── contexts/        # Auth, Theme contexts
│       └── services/        # API utilities
│
├── docker-compose.yaml      # Docker setup
└── README.th.md             # คุณอยู่ที่นี่ 👈
```

---

## 🔧 API Endpoints

| Path | Method | คำอธิบาย |
|------|--------|---------|
| `/api/users/signup` | POST | สมัครสมาชิก |
| `/api/users/signin` | POST | เข้าสู่ระบบ |
| `/api/goals` | CRUD | จัดการเป้าหมาย |
| `/api/habits` | CRUD | จัดการนิสัย |
| `/api/ideas` | CRUD | จัดการไอเดีย |
| `/api/finance` | CRUD | บันทึกการเงิน |
| `/api/community` | CRUD | โพสต์ชุมชน |
| `/api/rewards` | GET/POST | ระบบรางวัล |

---

## 🎨 UI Theme: SIGMA MALE

**Color Palette:**

| Variable | Color | ใช้สำหรับ |
|----------|-------|---------|
| Background | `#0a0a0a` | พื้นหลังหลัก |
| Accent | `#d4af37` | สี Gold สำหรับ highlight |
| Card BG | `#161616` | พื้นหลัง Card |
| Text Primary | `#f5f5f5` | ข้อความหลัก |

**Utility Classes:**

```css
.sigma-card     /* Card style สีเข้ม */
.sigma-btn      /* ปุ่ม Gold */
.sigma-input    /* Input field */
.sigma-badge    /* Badge/Tag */
.text-accent    /* ข้อความสี Gold */
```

---

## 💻 Development (Local ไม่ใช้ Docker)

### Backend

```bash
cd backend
npm install

# สร้าง .env แล้วตั้งค่า DATABASE_URL ชี้ไป PostgreSQL local

# Run migrations
npx prisma migrate dev

# Start server
npm run dev
```

### Frontend

```bash
cd frontend
npm install

# สร้าง .env.local
echo "NEXT_PUBLIC_API_URL=http://localhost:3001" > .env.local

# Start dev server
npm run dev
```

---

## 🗄️ Database Schema

**12 Models:**

| Model | คำอธิบาย |
|-------|---------|
| User | ผู้ใช้ (Auth, Profile, Points) |
| Goal | เป้าหมาย (Type, Progress, Deadline) |
| Habit | นิสัย (Streak, XP, Level) |
| Idea | ไอเดีย (PARA Category, Markdown) |
| FinanceEntry | บันทึกการเงิน |
| CommunityPost | โพสต์ชุมชน |
| Reward | รางวัลที่แลกได้ |
| RewardHistory | ประวัติคะแนน |
| Challenge | ความท้าทาย |
| ChallengeProgress | ความคืบหน้า Challenge |
| Mentorship | ระบบพี่เลี้ยง |
| Resource | ทรัพยากรการเรียนรู้ |

---

## 🚢 Production Deployment

### Option 1: Docker (แนะนำ)

```bash
# สร้าง .env สำหรับ production
# - เปลี่ยน JWT_SECRET เป็นค่าที่ปลอดภัย
# - ใช้ database URL ของ production
# - ตั้งค่า SMTP จริง

docker-compose -f docker-compose.yaml up -d --build
```

### Option 2: แยก Deploy

**Backend:**
- Deploy ไป Railway, Render, หรือ VPS
- ตั้งค่า Environment Variables
- Run `npx prisma migrate deploy`

**Frontend:**
- Deploy ไป Vercel หรือ Netlify
- ตั้งค่า `NEXT_PUBLIC_API_URL` ชี้ไป Backend URL

---

## 🔒 Security Notes

- เปลี่ยน `JWT_SECRET` เป็นค่าที่ยาวและสุ่ม
- ใช้ HTTPS ใน Production
- ตั้งค่า CORS ให้ถูกต้อง
- อย่า commit ไฟล์ `.env` ขึ้น Git

---

## 📝 Commands ที่ใช้บ่อย

```bash
# ดู logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Restart service
docker-compose restart backend

# Run migration
docker-compose exec backend npx prisma migrate deploy

# เข้า database console
docker-compose exec db psql -U sigma -d sigmadb

# หยุดทุก services
docker-compose down

# ลบทุกอย่างรวม volume
docker-compose down -v
```

---

## 🐛 Troubleshooting

| ปัญหา | วิธีแก้ |
|-------|--------|
| Backend ไม่ start | ตรวจสอบ DATABASE_URL และรอให้ DB พร้อม |
| Frontend 500 error | ตรวจสอบ NEXT_PUBLIC_API_URL |
| OTP ไม่ส่ง | ตรวจสอบ SMTP settings |
| Migration error | ลบ volume แล้ว build ใหม่ |

---

## 📄 License

MIT License - ใช้งานได้อิสระ

---

**Built with 🐺 Sigma Mindset**