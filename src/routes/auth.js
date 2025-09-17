import { Router } from 'express';
import { getDb } from '../db.js';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const router = Router();

// Registro de usuário
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Dados inválidos' });
  if (typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ message: 'Senha deve ter pelo menos 6 caracteres' });
  }
  const emailOk = /.+@.+\..+/.test(email);
  if (!emailOk) return res.status(400).json({ message: 'E-mail inválido' });
  const db = getDb();
  const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (exists) return res.status(409).json({ message: 'E-mail já cadastrado' });
  const passwordHash = await bcrypt.hash(password, 10);
  const id = uuidv4();
  const now = new Date().toISOString();
  db.prepare('INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(id, name, email, passwordHash, 'colaborador', now);
  return res.status(201).json({ id, name, email, role: 'colaborador' });
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'E-mail e senha são obrigatórios' });
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) return res.status(404).json({ message: 'Usuário não registrado' });
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ message: 'Senha incorreta' });
  const token = jwt.sign({ sub: user.id, name: user.name, email: user.email, role: user.role || 'colaborador' }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '1d' });
  return res.json({ token });
});

// Perfil do usuário autenticado
router.get('/me', (req, res) => {
  return res.status(405).json({ message: 'Use /profile com JWT' });
});

export default router;


