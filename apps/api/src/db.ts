import { DatabaseSync } from 'node:sqlite';
import { hashPassword } from './security.js';

export function createDatabase(filename = ':memory:'): DatabaseSync {
  const db = new DatabaseSync(filename);
  db.exec('PRAGMA foreign_keys = ON;');
  initSchema(db);
  seedDatabase(db);
  return db;
}

export function initSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('student', 'admin')),
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS refresh_tokens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT UNIQUE NOT NULL,
      family_id TEXT NOT NULL,
      revoked INTEGER NOT NULL DEFAULT 0,
      replaced_by TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sku TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price_cents INTEGER NOT NULL CHECK(price_cents >= 0),
      stock INTEGER NOT NULL CHECK(stock >= 0),
      version INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
      quantity INTEGER NOT NULL CHECK(quantity > 0),
      total_cents INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'confirmed',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS idempotency_keys (
      key TEXT PRIMARY KEY,
      method TEXT NOT NULL,
      path TEXT NOT NULL,
      request_hash TEXT NOT NULL,
      status_code INTEGER NOT NULL,
      response_body TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      track TEXT NOT NULL DEFAULT 'API Engineering',
      completed_modules INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      level TEXT NOT NULL,
      modules_count INTEGER NOT NULL DEFAULT 10
    );

    CREATE TABLE IF NOT EXISTS books (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      isbn TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      published_year INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS webhooks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      target_url TEXT NOT NULL,
      payload TEXT NOT NULL,
      signature TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'delivered',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topic TEXT NOT NULL,
      payload TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS jobs (
      id TEXT PRIMARY KEY,
      kind TEXT NOT NULL,
      status TEXT NOT NULL,
      result TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      action TEXT NOT NULL,
      resource TEXT NOT NULL,
      detail TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS workshops (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      seats_left INTEGER NOT NULL CHECK(seats_left >= 0),
      version INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS reservations (
      id TEXT PRIMARY KEY,
      workshop_id TEXT NOT NULL REFERENCES workshops(id) ON DELETE CASCADE,
      learner_label TEXT NOT NULL,
      request_id TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

export function seedDatabase(db: DatabaseSync): void {
  const userCount = db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number };
  if (userCount.c === 0) {
    const insertUser = db.prepare(
      'INSERT INTO users (email, name, role, password_hash) VALUES (?, ?, ?, ?)',
    );
    insertUser.run('student@api-universe.dev', 'Surya Learner', 'student', hashPassword('StudentPass123!'));
    insertUser.run('admin@api-universe.dev', 'API Architect', 'admin', hashPassword('AdminPass123!'));
  }

  const productCount = db.prepare('SELECT COUNT(*) as c FROM products').get() as { c: number };
  if (productCount.c === 0) {
    const insertProduct = db.prepare(
      'INSERT INTO products (sku, name, category, price_cents, stock, version) VALUES (?, ?, ?, ?, ?, ?)',
    );
    insertProduct.run('API-GW-01', 'Edge API Gateway License', 'Infrastructure', 4900, 25, 1);
    insertProduct.run('API-SDK-02', 'TypeScript SDK Generator', 'Developer Tools', 2900, 40, 1);
    insertProduct.run('API-OBS-03', 'OpenTelemetry Collector Pack', 'Observability', 7900, 12, 1);
    insertProduct.run('API-SEC-04', 'Zero-Trust WAF Ruleset', 'Security', 9900, 5, 1);
  }

  const studentCount = db.prepare('SELECT COUNT(*) as c FROM students').get() as { c: number };
  if (studentCount.c === 0) {
    const insertStudent = db.prepare('INSERT INTO students (name, email, track, completed_modules) VALUES (?, ?, ?, ?)');
    insertStudent.run('Aarav Patel', 'aarav@example.dev', 'Backend Systems', 18);
    insertStudent.run('Maya Lin', 'maya@example.dev', 'Distributed APIs', 42);
  }

  const courseCount = db.prepare('SELECT COUNT(*) as c FROM courses').get() as { c: number };
  if (courseCount.c === 0) {
    const insertCourse = db.prepare('INSERT INTO courses (code, title, level, modules_count) VALUES (?, ?, ?, ?)');
    insertCourse.run('API-101', 'Internet, Networking & HTTP Foundations', 'beginner', 10);
    insertCourse.run('API-201', 'REST, Security & Concurrency', 'developer', 30);
    insertCourse.run('API-301', 'GraphQL, gRPC & Distributed Sagas', 'architect', 40);
  }

  const bookCount = db.prepare('SELECT COUNT(*) as c FROM books').get() as { c: number };
  if (bookCount.c === 0) {
    const insertBook = db.prepare('INSERT INTO books (isbn, title, author, published_year) VALUES (?, ?, ?, ?)');
    insertBook.run('978-0-13-449416-6', 'Clean Architecture', 'Robert C. Martin', 2017);
    insertBook.run('978-1-4493-7332-0', 'Designing Data-Intensive Applications', 'Martin Kleppmann', 2017);
  }

  const auditCount = db.prepare('SELECT COUNT(*) as c FROM audit_logs').get() as { c: number };
  if (auditCount.c === 0) {
    db.prepare('INSERT INTO audit_logs (actor_id, action, resource, detail) VALUES (?, ?, ?, ?)').run(
      2,
      'SANDBOX_INIT',
      '/api/v1/sandbox/state',
      'Initialized synthetic educational sandbox',
    );
  }

  const workshopCount = db.prepare('SELECT COUNT(*) as c FROM workshops').get() as { c: number };
  if (workshopCount.c === 0) {
    db.prepare('INSERT INTO workshops (id, title, seats_left, version) VALUES (?, ?, ?, ?)').run(
      'robotics',
      'Robotics workshop',
      1,
      1,
    );
  }
}

export function resetDatabase(db: DatabaseSync): void {
  db.exec(`
    DELETE FROM reservations;
    DELETE FROM workshops;
    DELETE FROM audit_logs;
    DELETE FROM jobs;
    DELETE FROM events;
    DELETE FROM webhooks;
    DELETE FROM idempotency_keys;
    DELETE FROM orders;
    DELETE FROM products;
    DELETE FROM refresh_tokens;
    DELETE FROM students;
    DELETE FROM courses;
    DELETE FROM books;
    DELETE FROM users;
    DELETE FROM sqlite_sequence;
  `);
  seedDatabase(db);
}
