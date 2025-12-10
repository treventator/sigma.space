# Sixma SaaS Project

This project is a web application built with a modern stack, focusing on personal development and idea management, incorporating concepts like Gamification, PARA Method, and CODE Method.

## Tech Stack

*   **Frontend:** Next.js (React Framework), TypeScript, SCSS Modules, Framer Motion
*   **Backend:** Node.js, Express.js, Prisma (ORM), PostgreSQL
*   **Authentication:** JWT, OTP Email Verification
*   **Containerization:** Docker, Docker Compose

## Features Implemented

### Landing Page

*   Hero section with video background.
*   Scroll-triggered animation for vertical text ("SIXMA", "ALPHA") using Framer Motion.
*   Feature highlights and Motto sections.

### Idea Management (`/ideas` page)

*   **CRUD Operations:** Create, Read, Update, Delete ideas.
*   **Markdown Support:**
    *   Write idea descriptions using Markdown syntax.
    *   Live split-view preview of Markdown while editing.
    *   Rendered Markdown display on idea cards.
*   **PARA Method Integration:**
    *   Categorize ideas into Projects, Areas, Resources, Archives using a dropdown in the form.
    *   Display PARA category tags on idea cards.
    *   Filter ideas by PARA category.
*   **UI/UX Enhancements:**
    *   Search ideas by title or description.
    *   Sort ideas by creation date, update date, or title (ascending/descending).
    *   Modern card-based layout for displaying ideas.
*   **Gamification:**
    *   Display user's total points (shared with Reward system).
    *   Display user's total idea count.
    *   Award Badges based on:
        *   Number of ideas created (e.g., 1, 5, 10, 25).
        *   Completing PARA coverage (having at least one idea in each category).
    *   Display earned badges.
    *   Show a progress bar towards the next count-based badge.
    *   Award points (+5) for creating a new idea.
    *   Award points (+10) for sharing an idea.
*   **CODE Method (Express):**
    *   "Share" button on ideas.
    *   Sharing marks the idea as shared (`sharedAt`), awards points, and automatically creates a linked post in the (assumed) Community section.
*   **CODE Method (Distill):**
    *   Added an optional "Summary" field to ideas.

### Other

*   User authentication (Signup with OTP, Login, Password Reset).
*   Session management with idle timeout and keep-alive.
*   Basic user profile display (points included).

## Project Structure

```
/
├── backend/        # Node.js/Express backend
│   ├── prisma/       # Prisma schema and migrations
│   ├── src/
│   │   ├── controllers/ # API logic
│   │   ├── middlewares/ # Auth, etc.
│   │   ├── routes/      # API routes
│   │   └── ...        # Server setup, utils
│   ├── .env          # Environment variables (DB URL, JWT Secret, SMTP)
│   ├── Dockerfile
│   └── package.json
├── frontend/       # Next.js frontend
│   ├── public/       # Static assets (images, videos)
│   ├── src/
│   │   ├── app/         # App Router pages
│   │   ├── components/  # Reusable components
│   │   ├── contexts/    # React Context (Auth)
│   │   ├── styles/      # Global styles (if any)
│   │   └── ...        # Types, utils
│   ├── .env.local    # Frontend environment variables
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml # Docker Compose configuration
└── README.md          # This file
```

## Setup and Running

1.  **Prerequisites:** Docker and Docker Compose installed.
2.  **Environment Variables:**
    *   Create `.env` in the `backend/` directory (referencing `.env.example` if available or setting `DATABASE_URL`, `JWT_SECRET`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`).
    *   Create `.env.local` in the `frontend/` directory if needed for frontend-specific variables (e.g., `NEXT_PUBLIC_API_URL`).
3.  **Build Docker Images:**
    ```bash
    docker-compose build
    ```
    *(Use `--no-cache` if you need to force a rebuild)*
4.  **Run Database Migrations (First time or after schema changes):**
    *(Ensure the database service is running, you might need `docker-compose up -d db` first)*
    ```bash
    docker-compose run --rm backend npx prisma migrate deploy
    # Or for development:
    # docker-compose run --rm backend npx prisma migrate dev
    ```
5.  **Start Services:**
    ```bash
    docker-compose up -d
    ```
6.  **View Logs:**
    ```bash
    docker-compose logs -f
    ```
7.  **Access Application:**
    *   Frontend: `http://localhost:3000` (or as configured)
    *   Backend API: Usually not accessed directly, but might be on `http://localhost:5000` (or as configured)

## Stopping Services

```bash
docker-compose down
```

## Automated Testing

### Backend

1. ติดตั้ง dependencies:
    ```bash
    cd backend
    npm install
    ```
2. รัน test:
    ```bash
    npm test
    ```

### Frontend

1. ติดตั้ง dependencies:
    ```bash
    cd frontend
    npm install
    ```
2. รัน test:
    ```bash
    npm test
    ```

## Continuous Integration (CI/CD)

โปรเจกต์นี้มีการตั้งค่า GitHub Actions Workflow ใน `.github/workflows/ci.yml` เพื่อรัน test อัตโนมัติทั้ง backend และ frontend ทุกครั้งที่มีการ push หรือ pull request ไปยัง branch `main` หรือ `develop`

- Workflow จะ checkout โค้ด, ติดตั้ง dependencies, และรัน `npm test` ในแต่ละ service
- ช่วยให้มั่นใจว่าโค้ดใหม่ ๆ ผ่านการทดสอบก่อน merge 