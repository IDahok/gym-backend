import { Router } from 'express';
import { getDb } from '../db.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

router.get('/', authRequired, (req, res) => {
  const db = getDb();
  const user = db.prepare('SELECT id, name, email, role, avatar_url, created_at FROM users WHERE id = ?').get(req.user.sub);
  res.json(user);
});

router.put('/', authRequired, (req, res) => {
  const db = getDb();
  const { name, avatar_url } = req.body;
  db.prepare('UPDATE users SET name = COALESCE(?, name), avatar_url = COALESCE(?, avatar_url) WHERE id = ?')
    .run(name ?? null, avatar_url ?? null, req.user.sub);
  const updated = db.prepare('SELECT id, name, email, role, avatar_url, created_at FROM users WHERE id = ?').get(req.user.sub);
  res.json(updated);
});

export default router;


