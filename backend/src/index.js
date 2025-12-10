require('dotenv').config();
const express = require('express');
const { PrismaClient } = require('@prisma/client');
const i18next = require('i18next');
const i18nextMiddleware = require('i18next-express-middleware');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const session = require('express-session');

const app = express();
const prisma = new PrismaClient();

// Function to create super admin on startup
async function createSuperAdmin() {
  const {
    SUPER_ADMIN_EMAIL,
    SUPER_ADMIN_PASSWORD,
    SUPER_ADMIN_FIRST_NAME,
    SUPER_ADMIN_LAST_NAME
  } = process.env;

  if (!SUPER_ADMIN_EMAIL || !SUPER_ADMIN_PASSWORD) {
    console.warn('Super admin credentials not provided in environment variables. Skipping creation.');
    return;
  }

  try {
    // Check if super admin already exists
    const existingAdmin = await prisma.user.findUnique({
      where: { email: SUPER_ADMIN_EMAIL }
    });

    if (existingAdmin) {
      console.log(`Super admin with email ${SUPER_ADMIN_EMAIL} already exists.`);
      return;
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(SUPER_ADMIN_PASSWORD, 10);

    // Create the super admin user
    const superAdmin = await prisma.user.create({
      data: {
        email: SUPER_ADMIN_EMAIL,
        password: hashedPassword,
        thaiFirstName: SUPER_ADMIN_FIRST_NAME || 'ผู้ดูแล',
        thaiLastName: SUPER_ADMIN_LAST_NAME || 'ระบบ',
        roles: 'super admin',
        verified: true,
        profile: `Super Admin`
      }
    });

    console.log(`Super admin account created successfully: ${SUPER_ADMIN_EMAIL}`);
  } catch (error) {
    console.error('Error creating super admin:', error);
  }
}

// Log every incoming request
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// Parse JSON bodies
app.use(bodyParser.json());
// Parse URL-encoded bodies
app.use(bodyParser.urlencoded({ extended: true }));

// Session Configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'fallback-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000,
  },
  rolling: true
}));

// i18next configuration for Thai only
i18next.init({
  lng: 'th',
  fallbackLng: 'th',
  preload: ['th'],
  resources: {
    th: {
      translation: {
        health: 'ระบบทำงานปกติ',
        error: 'เกิดข้อผิดพลาดในระบบ'
      }
    }
  }
});

app.use(i18nextMiddleware.handle(i18next));

// Ensure all responses are UTF-8
app.use((req, res, next) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  next();
});

// Import routes
const usersRoutes = require('./routes/users');
const goalsRoutes = require('./routes/goal');
const habitsRoutes = require('./routes/habits');
const financeRoutes = require('./routes/finance');
const communityRoutes = require('./routes/community');
const resourcesRoutes = require('./routes/resources');
const challengesRoutes = require('./routes/challenges');
const mentorshipRoutes = require('./routes/mentorship');
const dashboardRoutes = require('./routes/dashboard');
const ideasRoutes = require('./routes/ideas');
const rewardsRoutes = require('./routes/rewards');

// Register routes
app.use('/api/users', usersRoutes);
app.use('/api/goals', goalsRoutes);
app.use('/api/habits', habitsRoutes);
app.use('/api/finance', financeRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/resources', resourcesRoutes);
app.use('/api/challenges', challengesRoutes);
app.use('/api/mentorship', mentorshipRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/ideas', ideasRoutes);
app.use('/api/rewards', rewardsRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ message: req.t('health') });
});

// Global error handler (Thai)
app.use((err, req, res, next) => {
  // Log the error stack for debugging
  console.error(err);
  res.status(500).json({ error: req.t('error') });
});

const PORT = process.env.PORT || 3001;

// Start the server and create super admin
const server = app.listen(PORT, '0.0.0.0', async () => {
  console.log(`Sigma Nation SaaS backend running on port ${PORT}`);

  // Create super admin on startup
  try {
    await createSuperAdmin();
  } catch (error) {
    console.error('Failed to create super admin on startup:', error);
  }
});