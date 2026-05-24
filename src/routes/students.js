const express  = require('express');
const bcrypt   = require('bcryptjs');
const router   = express.Router();
const validate = require('../middleware/validate');
const { registerSchema } = require('../validators/studentSchema');

// In-memory store — swap for MongoDB/PostgreSQL in production
let students = [];
let nextId   = 1000;

// ── POST /api/students/register ──────────────────────────
router.post('/register', validate(registerSchema), async (req, res) => {
  try {
    const { password, ...safeData } = req.body;

    // 1. Check for duplicate email
    const exists = students.find(s => s.email === safeData.email);
    if (exists) {
      return res.status(409).json({
        success: false,
        error: 'An account with this email already exists',
      });
    }

    // 2. Hash password with bcrypt (salt rounds: 12)
    //    Never store plain-text passwords — this is hashed & one-way
    const passwordHash = await bcrypt.hash(password, 12);

    // 3. Build student record (password hash stored, never plain text)
    const student = {
      id:           nextId++,
      ...safeData,
      passwordHash,           // stored securely
      registeredAt: new Date().toISOString(),
      status:       'pending',
    };

    students.push(student);

    console.log(`✅ Registered: ${student.firstName} ${student.lastName} (${student.email})`);

    // 4. Never return passwordHash in response
    const { passwordHash: _ph, ...responseData } = student;

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data:    responseData,
    });

  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ success: false, error: 'Registration failed' });
  }
});

// ── GET /api/students ────────────────────────────────────
router.get('/', (_req, res) => {
  // Strip passwordHash from all records before returning
  const safe = students.map(({ passwordHash: _ph, ...s }) => s);
  res.json({ success: true, count: safe.length, data: safe });
});

// ── GET /api/students/:id ────────────────────────────────
router.get('/:id', (req, res) => {
  const student = students.find(s => s.id === +req.params.id);
  if (!student) return res.status(404).json({ success: false, error: 'Student not found' });
  const { passwordHash: _ph, ...safe } = student;
  res.json({ success: true, data: safe });
});

// ── DELETE /api/students/:id ─────────────────────────────
router.delete('/:id', (req, res) => {
  const idx = students.findIndex(s => s.id === +req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, error: 'Student not found' });
  const { passwordHash: _ph, ...safe } = students.splice(idx, 1)[0];
  res.json({ success: true, data: safe });
});

module.exports = router;
