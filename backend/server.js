require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server: SocketIO } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const path = require('path');
const connectDB = require('./src/config/database');
const { errorHandler, notFound } = require('./src/middleware/errorHandler');

// Route imports
const authRoutes = require('./src/routes/auth');
const productRoutes = require('./src/routes/products');
const trackingRoutes = require('./src/routes/tracking');
const fatigueRoutes = require('./src/routes/fatigue');
const recommendationRoutes = require('./src/routes/recommendations');
const dashboardRoutes = require('./src/routes/dashboard');
const storeRoutes = require('./src/routes/stores');
const verificationRoutes = require('./src/routes/verification');
const sdkRoutes = require('./src/routes/sdk');
const interventionRoutes = require('./src/routes/interventions');
const billingRoutes = require('./src/routes/billing');
const teamRoutes = require('./src/routes/team');
const apikeyRoutes = require('./src/routes/apikeys');
const webhookRoutes = require('./src/routes/webhooks');
const notificationRoutes = require('./src/routes/notifications');

// Jobs imports
const usageResetJob = require('./src/jobs/usageReset');
const storeHealthCheckJob = require('./src/jobs/storeHealthCheck');

const app = express();
const server = http.createServer(app);

// ─── Socket.IO Server ───────────────────────────────────────────────────────
const io = new SocketIO(server, {
  cors: {
    origin: [
      process.env.FRONTEND_URL || 'http://localhost:3000',
      'http://localhost:3000',
      'http://localhost:5173',
    ],
    methods: ['GET', 'POST'],
    credentials: true,
  },
  path: '/socket.io',
});

// Dashboard namespace — authenticated merchants
const dashboardNS = io.of('/dashboard');
dashboardNS.on('connection', (socket) => {
  const { workspaceId, storeId } = socket.handshake.query;

  if (workspaceId) {
    socket.join(`workspace:${workspaceId}`);
  }
  if (storeId) {
    socket.join(`store:${storeId}`);
  }

  socket.on('subscribe:store', (sid) => {
    socket.join(`store:${sid}`);
  });

  socket.on('unsubscribe:store', (sid) => {
    socket.leave(`store:${sid}`);
  });

  socket.emit('connected', { message: 'Dashboard real-time connected' });
});

// Broadcast helpers available to routes
app.locals.broadcastToStore = (storeId, data) => {
  dashboardNS.to(`store:${storeId}`).emit(data.type, data);
};

app.locals.broadcastToWorkspace = (workspaceId, data) => {
  dashboardNS.to(`workspace:${workspaceId}`).emit(data.type, data);
};

app.locals.io = io;

// ─── Database ────────────────────────────────────────────────────────────────
connectDB();

// ─── Security & Middleware ───────────────────────────────────────────────────
app.use(helmet({ 
  crossOriginEmbedderPolicy: false, 
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" } 
}));
app.use(compression());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// CORS
const corsOptions = {
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    'http://localhost:3000',
    'http://localhost:5173',
    'http://127.0.0.1:5500',
    'http://localhost:5500',
    'https://www.w3schools.com',
    'http://www.w3schools.com'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key', 'x-site-key'],
};
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// Body parsing
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  message: { success: false, message: 'Too many requests. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Stricter limit for auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many auth attempts. Please try again in 15 minutes.' },
});
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// ─── Serve SDK ──────────────────────────────────────────────────────────────
app.use('/sdk', express.static(path.join(__dirname, '..', 'sdk', 'dist'), {
  setHeaders: (res) => {
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Cache-Control', 'public, max-age=3600');
  },
}));

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/tracking', trackingRoutes);
app.use('/api/fatigue', fatigueRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/stores', storeRoutes);
app.use('/api/stores', verificationRoutes);
app.use('/api/sdk', sdkRoutes);
app.use('/api/interventions', interventionRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/team', teamRoutes);
app.use('/api/keys', apikeyRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/notifications', notificationRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    service: 'NeuroCart SaaS API',
    version: '2.0.0',
    timestamp: new Date().toISOString(),
    uptime: Math.round(process.uptime()),
    modules: [
      'auth', 'stores', 'verification', 'sdk', 'tracking', 'fatigue',
      'recommendations', 'interventions', 'analytics', 'billing',
      'team', 'apikeys', 'webhooks', 'notifications',
    ],
  });
});

// ─── Error Handling ──────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ─── Scheduled Jobs ──────────────────────────────────────────────────────────
usageResetJob();
storeHealthCheckJob();

// ─── Start Server ────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log('\n╔══════════════════════════════════════════╗');
  console.log('║       NeuroCart SaaS API v2.0             ║');
  console.log('╠══════════════════════════════════════════╣');
  console.log(`║  Port:      ${PORT}                          ║`);
  console.log(`║  Env:       ${(process.env.NODE_ENV || 'development').padEnd(28)}║`);
  console.log(`║  Socket.IO: http://localhost:${PORT}/socket.io ║`);
  console.log(`║  SDK:       http://localhost:${PORT}/sdk/      ║`);
  console.log('╚══════════════════════════════════════════╝\n');
});

module.exports = { app, server, io };
