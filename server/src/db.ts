import Database from 'better-sqlite3';
import path from 'path';
const dbPath = process.env.DB_PATH || path.join(__dirname, '../data/data.db');
const db = new Database(dbPath);
db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE,
  password_hash TEXT,
  role TEXT DEFAULT 'user'
);
CREATE TABLE IF NOT EXISTS trees (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT,
  start_value REAL NOT NULL,
  created_by INTEGER,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS nodes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tree_id INTEGER NOT NULL,
  parent_node_id INTEGER,
  op TEXT NOT NULL,
  operand REAL NOT NULL,
  result REAL NOT NULL,
  created_by INTEGER,
  created_at TEXT DEFAULT (datetime('now'))
);
`);
export default db;
