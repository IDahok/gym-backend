import { Router } from 'express';
import { getDb } from '../db.js';
import { v4 as uuidv4 } from 'uuid';
import { authRequired } from '../middleware/auth.js';

const router = Router();

router.get('/', authRequired, (req, res) => {
  const db = getDb();
  const sales = db.prepare('SELECT * FROM sales ORDER BY created_at DESC').all();
  const itemsStmt = db.prepare('SELECT * FROM sale_items WHERE sale_id = ?');
  const withItems = sales.map(s => ({ ...s, items: itemsStmt.all(s.id) }));
  res.json(withItems);
});

router.post('/', authRequired, (req, res) => {
  const { items, payment_method_id, discount_total = 0 } = req.body; // itens + forma de pagamento
  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ message: 'Itens inválidos' });
  const db = getDb();
  const saleId = uuidv4();
  const now = new Date().toISOString();
  const totalItems = items.reduce((acc, it) => acc + Number(it.unit_price) * Number(it.quantity), 0);
  const total = Math.max(0, totalItems - Number(discount_total || 0));
  const insertItem = db.prepare('INSERT INTO sale_items (id, sale_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?, ?)');
  const insertSale = db.prepare('INSERT INTO sales (id, user_id, total, created_at) VALUES (?, ?, ?, ?)');
  const updateStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?');
  const tx = db.transaction(() => {
    insertSale.run(saleId, req.user.sub, total, now);
    for (const it of items) {
      insertItem.run(uuidv4(), saleId, it.product_id, Number(it.quantity), Number(it.unit_price));
      updateStock.run(Number(it.quantity), it.product_id);
    }
  });
  tx();
  res.status(201).json({ id: saleId, user_id: req.user.sub, total, payment_method_id: payment_method_id || null, discount_total, created_at: now });
});

export default router;


