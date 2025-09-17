import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Caminho do arquivo SQLite. Em produção via Docker, montaremos um volume.
const dbPath = process.env.SQLITE_FILE || path.join(__dirname, '..', 'data', 'database.sqlite');

let db;

export function getDb() {
  if (!db) {
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
  }
  return db;
}

export function ensureDatabase() {
  const database = getDb();

  // Tabela de usuários para autenticação básica
  database
    .prepare(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'colaborador', -- admin ou colaborador
        avatar_url TEXT,
        created_at TEXT NOT NULL
      )
    `)
    .run();

  // Alunos
  database
    .prepare(`
      CREATE TABLE IF NOT EXISTS students (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT,
        phone TEXT,
        active INTEGER DEFAULT 1,
        plan_id TEXT,
        start_date TEXT,
        end_date TEXT,
        created_at TEXT NOT NULL
      )
    `)
    .run();

  // Planos
  database
    .prepare(`
      CREATE TABLE IF NOT EXISTS plans (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        duration_months INTEGER NOT NULL,
        price REAL NOT NULL,
        created_at TEXT NOT NULL
      )
    `)
    .run();

  // Presenças (frequência)
  database
    .prepare(`
      CREATE TABLE IF NOT EXISTS attendance (
        id TEXT PRIMARY KEY,
        student_id TEXT NOT NULL,
        type TEXT NOT NULL, -- checkin ou checkout
        timestamp TEXT NOT NULL,
        created_at TEXT NOT NULL
      )
    `)
    .run();

  // Pagamentos
  database
    .prepare(`
      CREATE TABLE IF NOT EXISTS payments (
        id TEXT PRIMARY KEY,
        student_id TEXT NOT NULL,
        plan_id TEXT NOT NULL,
        amount REAL NOT NULL,
        status TEXT NOT NULL, -- pago, pendente, atrasado
        due_date TEXT NOT NULL,
        paid_at TEXT,
        created_at TEXT NOT NULL
      )
    `)
    .run();

  // Formas de pagamento
  database
    .prepare(`
      CREATE TABLE IF NOT EXISTS payment_methods (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL, -- Cartão de crédito, Débito, Pix, Dinheiro
        active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL
      )
    `)
    .run();

  // Funcionários (usuários visíveis na gestão)
  database
    .prepare(`
      CREATE TABLE IF NOT EXISTS employees (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        role TEXT NOT NULL,
        phone TEXT,
        avatar_url TEXT,
        created_at TEXT NOT NULL
      )
    `)
    .run();

  // Produtos para venda
  database
    .prepare(`
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        stock INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      )
    `)
    .run();

  // Vendas de produtos
  database
    .prepare(`
      CREATE TABLE IF NOT EXISTS sales (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        total REAL NOT NULL,
        created_at TEXT NOT NULL
      )
    `)
    .run();

  database
    .prepare(`
      CREATE TABLE IF NOT EXISTS sale_items (
        id TEXT PRIMARY KEY,
        sale_id TEXT NOT NULL,
        product_id TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        unit_price REAL NOT NULL
      )
    `)
    .run();
}


