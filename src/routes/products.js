import { Router } from 'express';
import { getDb } from '../db.js';
import { v4 as uuidv4 } from 'uuid';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', authRequired, (req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM products ORDER BY created_at DESC').all();
  res.json(rows);
});

router.post('/', authRequired, requireRole('admin'), (req, res) => {
  const { name, price, stock } = req.body;
  if (!name || price === undefined) return res.status(400).json({ message: 'Dados inválidos' });
  const db = getDb();
  const id = uuidv4();
  const now = new Date().toISOString();
  db.prepare('INSERT INTO products (id, name, price, stock, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(id, name, Number(price), Number(stock || 0), now);
  res.status(201).json({ id, name, price: Number(price), stock: Number(stock || 0), created_at: now });
});

router.put('/:id', authRequired, requireRole('admin'), (req, res) => {
  const db = getDb();
  const current = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!current) return res.status(404).json({ message: 'Produto não encontrado' });
  const { name, price, stock } = req.body;
  db.prepare('UPDATE products SET name = ?, price = ?, stock = ? WHERE id = ?')
    .run(name ?? current.name, price !== undefined ? Number(price) : current.price, stock !== undefined ? Number(stock) : current.stock, req.params.id);
  const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  res.json(updated);
});

router.delete('/:id', authRequired, requireRole('admin'), (req, res) => {
  const db = getDb();
  const info = db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ message: 'Produto não encontrado' });
  res.status(204).send();
});

export default router;


