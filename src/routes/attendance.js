import { Router } from 'express';
import { getDb } from '../db.js';
import { v4 as uuidv4 } from 'uuid';
import { authRequired } from '../middleware/auth.js';

const router = Router();

// Lista de registros (com filtros simples por aluno)
router.get('/', authRequired, (req, res) => {
  const db = getDb();
  const { student_id } = req.query;
  let where = '1=1';
  const params = [];
  if (student_id) {
    where += ' AND student_id = ?';
    params.push(student_id);
  }
  const rows = db.prepare(`SELECT * FROM attendance WHERE ${where} ORDER BY timestamp DESC`).all(...params);
  res.json(rows);
});

// Check-in
router.post('/checkin', authRequired, (req, res) => {
  const { student_id } = req.body;
  if (!student_id) return res.status(400).json({ message: 'student_id é obrigatório' });
  const db = getDb();
  const id = uuidv4();
  const now = new Date().toISOString();
  db.prepare('INSERT INTO attendance (id, student_id, type, timestamp, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(id, student_id, 'checkin', now, now);
  res.status(201).json({ id, student_id, type: 'checkin', timestamp: now, created_at: now });
});

// Check-out
router.post('/checkout', authRequired, (req, res) => {
  const { student_id } = req.body;
  if (!student_id) return res.status(400).json({ message: 'student_id é obrigatório' });
  const db = getDb();
  const id = uuidv4();
  const now = new Date().toISOString();
  db.prepare('INSERT INTO attendance (id, student_id, type, timestamp, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(id, student_id, 'checkout', now, now);
  res.status(201).json({ id, student_id, type: 'checkout', timestamp: now, created_at: now });
});

export default router;


