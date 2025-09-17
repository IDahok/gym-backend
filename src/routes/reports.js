import { Router } from 'express';
import { getDb } from '../db.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

router.get('/summary', authRequired, (req, res) => {
  const db = getDb();
  const totalStudents = db.prepare('SELECT COUNT(*) as c FROM students').get().c;
  const activeStudents = db.prepare('SELECT COUNT(*) as c FROM students WHERE active = 1').get().c;
  const delinquent = db.prepare("SELECT COUNT(*) as c FROM payments WHERE status = 'atrasado'").get().c;
  const pending = db.prepare("SELECT COUNT(*) as c FROM payments WHERE status = 'pendente'").get().c;
  const paidThisMonth = db.prepare(
    `SELECT COALESCE(SUM(amount), 0) as total FROM payments
     WHERE status = 'pago' AND substr(paid_at, 1, 7) = substr(?, 1, 7)`
  ).get(new Date().toISOString()).total;

  res.json({ totalStudents, activeStudents, delinquent, pending, paidThisMonth });
});

export default router;


