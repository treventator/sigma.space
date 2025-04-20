#!/bin/sh
set -e

# Wait for PostgreSQL to be ready using pg_isready
echo "Waiting for PostgreSQL to be ready..."
until pg_isready -h "$DATABASE_HOST" -p "$DATABASE_PORT" -U "$DATABASE_USER"; do
  echo "PostgreSQL is unavailable - sleeping"
  sleep 1
done
echo "PostgreSQL is up - executing command"

# Run Prisma migrations
echo "Running Prisma migrations..."
npx prisma migrate deploy --schema ./prisma/schema.prisma

# # Generate Prisma client
# echo "Generating Prisma client..."
# npx prisma generate --schema ./prisma/schema.prisma

# Super admin validation
if [ -z "$SUPER_ADMIN_EMAIL" ] || [ -z "$SUPER_ADMIN_PASSWORD" ]; then
  echo "Warning: Super admin credentials not fully configured in environment variables."
  echo "         Super admin will not be created automatically."
else
  echo "Super admin configuration detected. Admin will be created on first startup if it doesn't exist."
  echo "Super admin email: $SUPER_ADMIN_EMAIL"
fi

# Start the Express server
echo "Starting backend server..."
exec node src/index.js