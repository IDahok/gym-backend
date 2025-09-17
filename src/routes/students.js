import { Router } from 'express';
import { getDb } from '../db.js';
import { v4 as uuidv4 } from 'uuid';
import { authRequired } from '../middleware/auth.js';

const router = Router();

// Lista com filtros simples
router.get('/', authRequired, (req, res) => {
  const db = getDb();
  const { q, active } = req.query;
  let where = '1=1';
  const params = [];
  if (q) {
    where += ' AND (name LIKE ? OR email LIKE ?)';
    params.push(`%${q}%`, `%${q}%`);
  }
  if (active !== undefined) {
    where += ' AND active = ?';
    params.push(Number(active) ? 1 : 0);
  }
  const rows = db.prepare(`SELECT * FROM students WHERE ${where} ORDER BY created_at DESC`).all(...params);
  res.json(rows);
});

// Obter por id
router.get('/:id', authRequired, (req, res) => {
  const db = getDb();
  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id);
  if (!student) return res.status(404).json({ message: 'Aluno não encontrado' });
  res.json(student);
});

// Criar
router.post('/', authRequired, (req, res) => {
  const { name, email, phone, plan_id, start_date, end_date, active = 1 } = req.body;
  if (!name) return res.status(400).json({ message: 'Nome é obrigatório' });
  const db = getDb();
  const id = uuidv4();
  const now = new Date().toISOString();
  db.prepare(`INSERT INTO students (id, name, email, phone, active, plan_id, start_date, end_date, created_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, name, email || null, phone || null, active ? 1 : 0, plan_id || null, start_date || null, end_date || null, now
  );
  res.status(201).json({ id, name, email, phone, active: active ? 1 : 0, plan_id, start_date, end_date, created_at: now });
});

// Atualizar
router.put('/:id', authRequired, (req, res) => {
  const { name, email, phone, active, plan_id, start_date, end_date } = req.body;
  const db = getDb();
  const current = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id);
  if (!current) return res.status(404).json({ message: 'Aluno não encontrado' });
  db.prepare(`UPDATE students SET name = ?, email = ?, phone = ?, active = ?, plan_id = ?, start_date = ?, end_date = ? WHERE id = ?`).run(
    name ?? current.name,
    email ?? current.email,
    phone ?? current.phone,
    active !== undefined ? (active ? 1 : 0) : current.active,
    plan_id ?? current.plan_id,
    start_date ?? current.start_date,
    end_date ?? current.end_date,
    req.params.id
  );
  const updated = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id);
  res.json(updated);
});

// Remover
router.delete('/:id', authRequired, (req, res) => {
  const db = getDb();
  const info = db.prepare('DELETE FROM students WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ message: 'Aluno não encontrado' });
  res.status(204).send();
});

export default router;


