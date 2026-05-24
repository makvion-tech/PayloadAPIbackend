const express         = require('express');
const cors            = require('cors');
const helmet          = require('helmet');
const rateLimit       = require('express-rate-limit');
const mongoSanitize   = require('express-mongo-sanitize');
const xssClean        = require('xss-clean');
const studentRoutes   = require('./routes/students');

const app  = express();
const PORT = process.env.PORT || 3000;

// ═══════════════════════════════════════════════════════
//  SECURITY MIDDLEWARE STACK
// ═══════════════════════════════════════════════════════

// 1. Helmet — sets secure HTTP headers
//    Prevents: clickjacking, MIME sniffing, XSS via headers
app.use(helmet());

// 2. CORS — only allow requests from your frontend origin
//    Change the origin to your Vercel URL in production
const allowedOrigins = [
  'http://localhost:5500',
  'http://127.0.0.1:5500',
  'http://localhost:3000',
  process.env.FRONTEND_URL || '*',  // set this on Render
];
app.use(cors({
  origin: (origin, callback) => {
    // allow requests with no origin (e.g. curl, Postman)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS: origin ${origin} not allowed`));
    }
  },
  methods: ['GET', 'POST', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// 3. Body parsers (limit size — prevents large payload attacks)
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// 4. NoSQL injection sanitizer
//    Strips $, . from request body/params/query
app.use(mongoSanitize());

// 5. XSS sanitizer
//    Strips/escapes HTML tags from input
app.use(xssClean());

// 6. Global rate limiter — 100 requests per 15 minutes per IP
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, error: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(globalLimiter);

// 7. Strict rate limiter for registration — 10 per hour per IP
//    Prevents brute-force / spam registrations
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: { success: false, error: 'Too many registration attempts. Try again in an hour.' },
});
app.use('/api/students/register', registerLimiter);

// ═══════════════════════════════════════════════════════
//  LOGGER
// ═══════════════════════════════════════════════════════
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path} — IP: ${req.ip}`);
  next();
});

// ═══════════════════════════════════════════════════════
//  ROUTES
// ═══════════════════════════════════════════════════════
app.use('/api/students', studentRoutes);

app.get('/', (_req, res) => {
  res.json({ status: 'ok', message: 'Student Registration API 🚀' });
});

// ═══════════════════════════════════════════════════════
//  ERROR HANDLERS
// ═══════════════════════════════════════════════════════
app.use((_req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

app.use((err, _req, res, _next) => {
  console.error(err.stack);
  // Never expose stack trace to client in production
  const message = process.env.NODE_ENV === 'production'
    ? 'Internal server error'
    : err.message;
  res.status(500).json({ success: false, error: message });
});

app.listen(PORT, () => {
  console.log(`\n🚀  API running → http://localhost:${PORT}`);
  console.log(`🔒  Security: Helmet, CORS, Rate Limiting, XSS, NoSQL Sanitization\n`);
});
