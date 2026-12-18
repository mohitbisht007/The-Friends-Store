require('dotenv').config();

const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');

const connectDB = require('./config/db');
const ApiError = require('./utils/ApiError');
const { notFound, errorHandler } = require('./middleware/error');
const { UPLOAD_ROOT } = require('./utils/storage');
const { isCloudinaryConfigured } = require('./config/cloudinary');

function validateEnv() {
  const missing = ['MONGODB_URI', 'JWT_SECRET'].filter((key) => !process.env[key]);
  if (missing.length) {
    console.error(`\nMissing required environment variable(s): ${missing.join(', ')}`);
    console.error('Copy backend/.env.example to backend/.env and fill in the values (see README.md).\n');
    process.exit(1);
  }
  if (process.env.JWT_SECRET.length < 32) {
    console.error('\nJWT_SECRET must be at least 32 characters. Generate one with:');
    console.error(`  node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"\n`);
    process.exit(1);
  }
}

function createApp() {
  const app = express();
  const isProd = process.env.NODE_ENV === 'production';

  app.set('trust proxy', 1); // we normally sit behind the Next.js proxy and/or a hosting proxy
  app.disable('x-powered-by');

  // Allow product images to be embedded by the frontend (a different origin in development).
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

  const allowedOrigins = [process.env.CLIENT_URL || 'http://localhost:3000', ...(process.env.ALLOWED_ORIGINS || '').split(',')]
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
        return callback(new ApiError(403, 'This origin is not allowed by CORS.'));
      },
      credentials: true,
    })
  );

  if (!isProd) app.use(morgan('dev'));
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  // Demo images that ship with the project, then user uploads (when Cloudinary is not configured)
  app.use('/uploads/seed', express.static(path.join(__dirname, 'seed-assets'), { maxAge: '7d' }));
  app.use('/uploads', express.static(UPLOAD_ROOT, { maxAge: '7d' }));

  app.get('/api/health', (_req, res) =>
    res.json({ status: 'ok', uploads: isCloudinaryConfigured() ? 'cloudinary' : 'local', time: new Date().toISOString() })
  );

  app.use('/api/auth', require('./routes/authRoutes'));
  app.use('/api/products', require('./routes/productRoutes'));
  app.use('/api/categories', require('./routes/categoryRoutes'));
  app.use('/api/reviews', require('./routes/reviewRoutes'));
  app.use('/api/users', require('./routes/userRoutes'));
  app.use('/api/admin', require('./routes/adminRoutes'));
  app.use('/api/settings', require('./routes/settingsRoutes'));
  app.use('/api/instagram', require('./routes/instagramRoutes'));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

async function start() {
  validateEnv();
  await connectDB();
  const port = process.env.PORT || 5000;
  createApp().listen(port, () => {
    console.log(`The Friends Store API running on http://localhost:${port}`);
    console.log(`Image storage: ${isCloudinaryConfigured() ? 'Cloudinary' : 'local disk (backend/uploads)'}`);
  });
}

if (require.main === module) {
  start().catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  });
}

module.exports = { createApp };
