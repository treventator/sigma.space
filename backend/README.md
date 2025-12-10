# Backend (Sixma SaaS)

This directory contains the Node.js/Express backend application for the Sixma SaaS project. It handles API requests, business logic, database interactions, and authentication.

## Tech Stack & Key Libraries

*   **Framework:** Express.js
*   **Language:** JavaScript (Node.js)
*   **Database:** PostgreSQL
*   **ORM:** Prisma
*   **Authentication:** JSON Web Tokens (JWT) (`jsonwebtoken`), Password Hashing (`bcrypt`)
*   **Email:** Nodemailer (for OTP and Password Reset)
*   **Middleware:** CORS, Custom Auth Middleware
*   **Validation:** Implicit validation within controllers (can be enhanced with libraries like Joi or express-validator if needed)
*   **Other:** `crypto` (for password reset tokens)

## Folder Structure

*   `prisma/`: Contains Prisma schema (`schema.prisma`), migrations, and potentially seed scripts.
*   `src/`: Main source code directory.
    *   `controllers/`: Handles the logic for incoming requests from routes (e.g., `usersController.js`, `ideasController.js`). Interacts with Prisma Client.
    *   `middlewares/`: Contains Express middleware functions, particularly for authentication (`auth.js`) and session handling.
    *   `routes/`: Defines the API endpoints and maps them to controller functions (e.g., `users.js`, `ideas.js`).
    *   `config/` (Optional): Configuration files (e.g., database config if not using Prisma env directly).
    *   `utils/` (Optional): Utility functions (e.g., email sending helpers, token generation).
    *   `server.js` or `index.js` (or similar): Main entry point for the application, sets up Express server, middleware, and routes.
*   `.env`: **Crucial file** for storing environment variables (Database URL, JWT Secret, SMTP credentials). **Do not commit this file to version control.**
*   `package.json`: Project dependencies and scripts.
*   `package-lock.json`: Exact dependency versions.
*   `Dockerfile`: Instructions for building the Docker image for the backend service.
*   `docker-entrypoint.sh`: Script executed when the Docker container starts, often used for running migrations before starting the server.

## Key Features & API Endpoints

(Note: Based on controllers and routes observed. Prefixes like `/api` depend on server setup.)

*   **Authentication (`/users` or `/auth` routes):**
    *   `POST /signup`: Register a new user, send OTP.
    *   `POST /verify-otp`: Verify email using OTP.
    *   `POST /signin`: Log in user, return JWT and user data (including points).
    *   `POST /forgot-password`: Send password reset email.
    *   `GET /reset-password/:token`: Verify reset token.
    *   `POST /reset-password/:token`: Reset password with a valid token.
    *   `POST /session/keep-alive`: Endpoint for frontend to periodically hit to keep the session active (part of idle timeout). 
*   **Users (`/users` routes):**
    *   `GET /profile/:userId`: Get user profile details (requires auth).
    *   `PUT /profile/:userId`: Update user profile details (requires auth).
    *   `POST /profile/image/:userId`: Upload profile image (requires auth, likely uses `multer` middleware - not explicitly added but typical).
    *   `PUT /password`: Change user password (requires auth).
    *   `GET /` (Admin): Get all users.
    *   `PUT /role/:userId` (Admin): Update user role.
*   **Ideas (`/ideas` routes):**
    *   `POST /`: Create a new idea (+5 points).
    *   `GET /`: Get all ideas (requires auth).
    *   `GET /:id`: Get a specific idea (requires auth).
    *   `PUT /:id`: Update an idea (requires auth).
    *   `DELETE /:id`: Delete an idea (requires auth).
    *   `POST /:id/share`: Share an idea, create community post, award points (+10).
*   **Rewards (`/users` or `/rewards` routes):**
    *   `GET /rewards`: Get user's total points and reward history.
*   **(Potential based on Schema):** Endpoints for Goals, Habits, Finance Entries, Community Posts, Challenges, Mentorships, Resources.

## Environment Variables (`.env`)

This file is critical and must be created in the `backend/` root. It should define:

*   `DATABASE_URL`: Connection string for the PostgreSQL database (e.g., `postgresql://user:password@host:port/database?schema=public`).
*   `JWT_SECRET`: A strong, secret key for signing JWT tokens.
*   `JWT_EXPIRES_IN`: Token expiration time (e.g., `7d`, `1h`).
*   `SMTP_HOST`: Hostname for your SMTP server (e.g., `smtp.gmail.com`).
*   `SMTP_PORT`: Port for your SMTP server (e.g., `465` for SSL, `587` for TLS).
*   `SMTP_USER`: Username for SMTP authentication.
*   `SMTP_PASS`: Password (or App Password for services like Gmail) for SMTP authentication.
*   `FRONTEND_URL` (Optional but recommended): Base URL of the frontend application, used for constructing links in emails (e.g., password reset).

## Database Migrations

Prisma handles database migrations.

*   **Generate a new migration after schema changes:**
    ```bash
    npx prisma migrate dev --name your_migration_name
    # Or using Docker Compose:
    # docker-compose run --rm backend npx prisma migrate dev --name your_migration_name
    ```
*   **Apply migrations (typically in deployment or entrypoint script):**
    ```bash
    npx prisma migrate deploy
    # Or using Docker Compose:
    # docker-compose run --rm backend npx prisma migrate deploy
    ```

## Running Locally (Development)

While Docker is the primary method, you can run the backend standalone:

1.  Ensure PostgreSQL is running and accessible.
2.  Create the `.env` file with necessary variables.
3.  Navigate to the `backend/` directory.
4.  Install dependencies: `npm install`
5.  Apply migrations: `npx prisma migrate dev`
6.  Generate Prisma Client: `npx prisma generate`
7.  Start the server: `npm run dev` (or `npm start` depending on `package.json` scripts). 