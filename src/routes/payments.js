import { Router } from 'express';
import { getDb } from '../db.js';
import { v4 as uuidv4 } from 'uuid';
import { authRequired } from '../middleware/auth.js';

const router = Router();

// Listar pagamentos
router.get('/', authRequired, (req, res) => {
  const db = getDb();
  const { status, student_id } = req.query;
  let where = '1=1';
  const params = [];
  if (status) { where += ' AND status = ?'; params.push(status); }
  if (student_id) { where += ' AND student_id = ?'; params.push(student_id); }
  const rows = db.prepare(`SELECT * FROM payments WHERE ${where} ORDER BY due_date DESC`).all(...params);
  res.json(rows);
});

// Criar pagamento
router.post('/', authRequired, (req, res) => {
  const { student_id, plan_id, amount, status, due_date, paid_at } = req.body;
  if (!student_id || !plan_id || amount === undefined || !status || !due_date) {
    return res.status(400).json({ message: 'Dados inválidos' });
  }
  const db = getDb();
  const id = uuidv4();
  const now = new Date().toISOString();
  db.prepare('INSERT INTO payments (id, student_id, plan_id, amount, status, due_date, paid_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .run(id, student_id, plan_id, Number(amount), status, due_date, paid_at || null, now);
  res.status(201).json({ id, student_id, plan_id, amount: Number(amount), status, due_date, paid_at: paid_at || null, created_at: now });
});

// Atualizar status/infos
router.put('/:id', authRequired, (req, res) => {
  const db = getDb();
  const current = db.prepare('SELECT * FROM payments WHERE id = ?').get(req.params.id);
  if (!current) return res.status(404).json({ message: 'Pagamento não encontrado' });
  const { amount, status, due_date, paid_at } = req.body;
  db.prepare('UPDATE payments SET amount = ?, status = ?, due_date = ?, paid_at = ? WHERE id = ?')
    .run(
      amount !== undefined ? Number(amount) : current.amount,
      status ?? current.status,
      due_date ?? current.due_date,
      paid_at !== undefined ? (paid_at || null) : current.paid_at,
      req.params.id
    );
  const updated = db.prepare('SELECT * FROM payments WHERE id = ?').get(req.params.id);
  res.json(updated);
});

router.delete('/:id', authRequired, (req, res) => {
  const db = getDb();
  const info = db.prepare('DELETE FROM payments WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ message: 'Pagamento não encontrado' });
  res.status(204).send();
});

export default router;


