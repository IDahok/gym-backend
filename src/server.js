import 'dotenv/config';
import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import { ensureDatabase } from './db.js';
import authRoutes from './routes/auth.js';
import studentsRoutes from './routes/students.js';
import plansRoutes from './routes/plans.js';
import attendanceRoutes from './routes/attendance.js';
import paymentsRoutes from './routes/payments.js';
import reportsRoutes from './routes/reports.js';
import profileRoutes from './routes/profile.js';
import employeesRoutes from './routes/employees.js';
import productsRoutes from './routes/products.js';
import salesRoutes from './routes/sales.js';
import paymentMethodsRoutes from './routes/payment_methods.js';

// Resolve __dirname em ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middlewares básicos
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Inicializa/garante banco e tabelas
ensureDatabase();

// Rotas
app.use('/api/auth', authRoutes);
app.use('/api/students', studentsRoutes);
app.use('/api/plans', plansRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/employees', employeesRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/sales', salesRoutes);
app.use('/api/payment-methods', paymentMethodsRoutes);

// Healthcheck
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  // Log simples informando a porta
  console.log(`Backend iniciado na porta ${PORT}`);
});


