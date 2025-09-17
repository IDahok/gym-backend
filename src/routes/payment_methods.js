import { Router } from 'express';
import { getDb } from '../db.js';
import { v4 as uuidv4 } from 'uuid';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', authRequired, (req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM payment_methods ORDER BY created_at DESC').all();
  res.json(rows);
});

router.post('/', authRequired, requireRole('admin'), (req, res) => {
  const { name, active = 1 } = req.body;
  if (!name) return res.status(400).json({ message: 'Nome é obrigatório' });
  const db = getDb();
  const id = uuidv4();
  const now = new Date().toISOString();
  db.prepare('INSERT INTO payment_methods (id, name, active, created_at) VALUES (?, ?, ?, ?)')
    .run(id, name, active ? 1 : 0, now);
  res.status(201).json({ id, name, active: active ? 1 : 0, created_at: now });
});

router.put('/:id', authRequired, requireRole('admin'), (req, res) => {
  const db = getDb();
  const current = db.prepare('SELECT * FROM payment_methods WHERE id = ?').get(req.params.id);
  if (!current) return res.status(404).json({ message: 'Forma de pagamento não encontrada' });
  const { name, active } = req.body;
  db.prepare('UPDATE payment_methods SET name = ?, active = ? WHERE id = ?')
    .run(name ?? current.name, active !== undefined ? (active ? 1 : 0) : current.active, req.params.id);
  const updated = db.prepare('SELECT * FROM payment_methods WHERE id = ?').get(req.params.id);
  res.json(updated);
});

router.delete('/:id', authRequired, requireRole('admin'), (req, res) => {
  const db = getDb();
  const info = db.prepare('DELETE FROM payment_methods WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ message: 'Forma de pagamento não encontrada' });
  res.status(204).send();
});

export default router;


