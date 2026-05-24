const express  = require('express');
const router   = express.Router();
const validate = require('../middleware/validate');
const { registerSchema } = require('../validators/studentSchema');

// In-memory store — swap for MongoDB/PostgreSQL in production
let students = [];
let nextId   = 1000;

// ── POST /api/students/register ──────────────────────────
router.post('/register', validate(registerSchema), (req, res) => {
  const { password, ...safeData } = req.body; // never store raw password

  // Check for duplicate email
  const exists = students.find(s => s.email === safeData.email);
  if (exists) {
    return res.status(409).json({
      success: false,
      error:   'An account with this email already exists',
    });
  }

  const student = {
    id:          nextId++,
    ...safeData,
    registeredAt: new Date().toISOString(),
    status:      'pending',
  };

  students.push(student);

  console.log(`✅ New registration: ${student.firstName} ${student.lastName} (${student.email})`);

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    data:    student,
  });
});

// ── GET /api/students ────────────────────────────────────
router.get('/', (_req, res) => {
  res.json({
    success: true,
    count:   students.length,
    data:    students,
  });
});

// ── GET /api/students/:id ────────────────────────────────
router.get('/:id', (req, res) => {
  const student = students.find(s => s.id === +req.params.id);
  if (!student) return res.status(404).json({ success: false, error: 'Student not found' });
  res.json({ success: true, data: student });
});

// ── DELETE /api/students/:id ─────────────────────────────
router.delete('/:id', (req, res) => {
  const idx = students.findIndex(s => s.id === +req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, error: 'Student not found' });
  const removed = students.splice(idx, 1)[0];
  res.json({ success: true, data: removed });
});

module.exports = router;
