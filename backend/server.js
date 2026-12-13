require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { initFirebaseAdmin, isFirebaseConfigured } = require('./config/firebaseAdmin');
const { seedDemoData } = require('./services/seeder');

const authRoutes = require('./routes/authRoutes');
const deviceRoutes = require('./routes/deviceRoutes');
const greenhouseRoutes = require('./routes/greenhouseRoutes');
const coldChainRoutes = require('./routes/coldChainRoutes');
const alertRoutes = require('./routes/alertRoutes');
const demoRoutes = require('./routes/demoRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

initFirebaseAdmin();

// Dynamic CORS via FRONTEND_URL (supports comma-separated origins + localhost dev)
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (
        allowedOrigins.includes(origin) ||
        origin.endsWith('.vercel.app') ||
        origin.startsWith('http://localhost:') ||
        origin.startsWith('http://127.0.0.1:')
      ) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked origin: ${origin}`));
    },
    credentials: true,
  })
);

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));

// Health check endpoint for Render
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'AgriSmart 360 API',
    firebaseConfigured: isFirebaseConfigured(),
    demoMode: process.env.DEMO_MODE !== 'false',
    timestamp: new Date().toISOString(),
  });
});

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api', greenhouseRoutes);
app.use('/api', coldChainRoutes);
app.use('/api', alertRoutes);
app.use('/api/demo', demoRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err);
  res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
});

async function start() {
  if (process.env.DEMO_MODE !== 'false') {
    const seedRes = await seedDemoData({ force: false });
    console.log('[Seeder]', seedRes.message);
  }

  app.listen(PORT, () => {
    console.log(`[AgriSmart 360 Backend] Running on port ${PORT}`);
  });
}

start();
