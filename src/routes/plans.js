import { Router } from 'express';
import { getDb } from '../db.js';
import { v4 as uuidv4 } from 'uuid';
import { authRequired } from '../middleware/auth.js';

const router = Router();

router.get('/', authRequired, (req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM plans ORDER BY created_at DESC').all();
  res.json(rows);
});

router.post('/', authRequired, (req, res) => {
  const { name, duration_months, price } = req.body;
  if (!name || !duration_months || !price) return res.status(400).json({ message: 'Dados inválidos' });
  const db = getDb();
  const id = uuidv4();
  const now = new Date().toISOString();
  db.prepare('INSERT INTO plans (id, name, duration_months, price, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(id, name, Number(duration_months), Number(price), now);
  res.status(201).json({ id, name, duration_months: Number(duration_months), price: Number(price), created_at: now });
});

router.put('/:id', authRequired, (req, res) => {
  const db = getDb();
  const current = db.prepare('SELECT * FROM plans WHERE id = ?').get(req.params.id);
  if (!current) return res.status(404).json({ message: 'Plano não encontrado' });
  const { name, duration_months, price } = req.body;
  db.prepare('UPDATE plans SET name = ?, duration_months = ?, price = ? WHERE id = ?')
    .run(
      name ?? current.name,
      duration_months !== undefined ? Number(duration_months) : current.duration_months,
      price !== undefined ? Number(price) : current.price,
      req.params.id
    );
  const updated = db.prepare('SELECT * FROM plans WHERE id = ?').get(req.params.id);
  res.json(updated);
});

router.delete('/:id', authRequired, (req, res) => {
  const db = getDb();
  const info = db.prepare('DELETE FROM plans WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ message: 'Plano não encontrado' });
  res.status(204).send();
});

export default router;


