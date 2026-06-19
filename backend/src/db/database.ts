import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = path.join(__dirname, '../../data/platform.db');

const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(DB_PATH);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS industries (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    sector TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'active',
    invited_at TEXT NOT NULL,
    joined_at TEXT,
    icon TEXT DEFAULT '🏭',
    color TEXT DEFAULT '#6366f1'
  );

  CREATE TABLE IF NOT EXISTS metrics (
    id TEXT PRIMARY KEY,
    industry_id TEXT NOT NULL REFERENCES industries(id) ON DELETE CASCADE,
    year INTEGER NOT NULL,
    quarter INTEGER NOT NULL,
    revenue REAL,
    growth_rate REAL,
    market_share REAL,
    employment INTEGER,
    investment REAL,
    recorded_at TEXT NOT NULL,
    UNIQUE(industry_id, year, quarter)
  );

  CREATE TABLE IF NOT EXISTS tags (
    id TEXT PRIMARY KEY,
    industry_id TEXT NOT NULL REFERENCES industries(id) ON DELETE CASCADE,
    label TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS notes (
    id TEXT PRIMARY KEY,
    industry_id TEXT NOT NULL REFERENCES industries(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    author TEXT NOT NULL DEFAULT 'Analyst',
    created_at TEXT NOT NULL
  );
`);

export default db;
