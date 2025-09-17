import { Router } from 'express';
import { getDb } from '../db.js';
import { v4 as uuidv4 } from 'uuid';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', authRequired, (req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM employees ORDER BY created_at DESC').all();
  res.json(rows);
});

router.post('/', authRequired, requireRole('admin'), (req, res) => {
  const { user_id, name, email, role, phone, avatar_url } = req.body;
  if (!user_id || !name || !email || !role) return res.status(400).json({ message: 'Dados inválidos' });
  const db = getDb();
  const id = uuidv4();
  const now = new Date().toISOString();
  db.prepare('INSERT INTO employees (id, user_id, name, email, role, phone, avatar_url, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .run(id, user_id, name, email, role, phone || null, avatar_url || null, now);
  res.status(201).json({ id, user_id, name, email, role, phone, avatar_url, created_at: now });
});

router.put('/:id', authRequired, requireRole('admin'), (req, res) => {
  const db = getDb();
  const current = db.prepare('SELECT * FROM employees WHERE id = ?').get(req.params.id);
  if (!current) return res.status(404).json({ message: 'Funcionário não encontrado' });
  const { name, email, role, phone, avatar_url } = req.body;
  db.prepare('UPDATE employees SET name = ?, email = ?, role = ?, phone = ?, avatar_url = ? WHERE id = ?')
    .run(name ?? current.name, email ?? current.email, role ?? current.role, phone ?? current.phone, avatar_url ?? current.avatar_url, req.params.id);
  const updated = db.prepare('SELECT * FROM employees WHERE id = ?').get(req.params.id);
  res.json(updated);
});

router.delete('/:id', authRequired, requireRole('admin'), (req, res) => {
  const db = getDb();
  const info = db.prepare('DELETE FROM employees WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ message: 'Funcionário não encontrado' });
  res.status(204).send();
});

export default router;


