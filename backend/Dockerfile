# ---- Base Image ----
FROM node:20-alpine

# Install PostgreSQL client utilities
RUN apk add --no-cache postgresql-client

WORKDIR /app

# Install dependencies
COPY package.json package-lock.json* ./
RUN npm install

# Install additional dependencies
RUN npm install jsonwebtoken bcrypt multer cors nodemailer body-parser

# Copy Prisma schema
COPY prisma/schema.prisma ./prisma/

# Generate Prisma client
RUN npx prisma generate

# Copy source code
COPY . .

# Copy entrypoint script
COPY docker-entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

# Expose port 3001
EXPOSE 3001

# Use environment variables for configuration (DATABASE_URL, SMTP config, etc.)

# Start: run migrations, then start server
ENTRYPOINT ["docker-entrypoint.sh"]