const express = require('express');
const cors    = require('cors');
const studentRoutes = require('./routes/students');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── CORS: allow any origin (update in production) ───────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Logger ──────────────────────────────────────────────
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ── Routes ──────────────────────────────────────────────
app.use('/api/students', studentRoutes);

// ── Health check ────────────────────────────────────────
app.get('/', (_req, res) => {
  res.json({ status: 'ok', message: 'Student Registration API 🚀' });
});

// ── 404 ─────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

// ── Global error handler ─────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`\n🚀  API running → http://localhost:${PORT}\n`);
});
