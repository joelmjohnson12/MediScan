require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const { db, initDatabase } = require('./db');
const { requireAuth } = require('./middleware/auth');

const authRoutes = require('./routes/auth');
const medicationRoutes = require('./routes/medications');
const savedRoutes = require('./routes/saved');
const susRoutes = require('./routes/sus');

const app = express();
const PORT = Number(process.env.PORT || 3000);

const corsOrigin = process.env.CORS_ORIGIN || '*';
app.use(cors({ origin: corsOrigin === '*' ? '*' : corsOrigin.split(',').map((s) => s.trim()) }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'MediScan Patient Medication API',
    dbClient: db.client,
    timestamp: new Date().toISOString()
  });
});

app.get('/api/stats', requireAuth, async (req, res, next) => {
  try {
    const stats = await db.getStats(req.user.id);
    return res.json(stats);
  } catch (err) {
    return next(err);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/medications', medicationRoutes);
app.use('/api/saved', savedRoutes);
app.use('/api/sus', susRoutes);

app.use('/vendor/zxing-wasm', express.static(path.join(__dirname, '..', 'node_modules', 'zxing-wasm', 'dist')));
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

app.use((err, _req, res, _next) => {
  console.error('[MediScan Error]', err);
  res.status(500).json({ error: err.message || 'Internal server error.' });
});

initDatabase()
  .then((client) => {
    app.listen(PORT, () => {
      console.log(`MediScan server running on http://localhost:${PORT} (DB_CLIENT=${client})`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });
