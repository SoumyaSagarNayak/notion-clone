import sqlite3 from "sqlite3";
import { fileURLToPath } from "url";
import path from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Database file will be saved in the project root
const DB_FILE = path.join(__dirname, "../s_notion.db");

const db = new sqlite3.Database(DB_FILE);

// Promisified database helpers
export const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
};

export const dbGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

export const dbAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

// Setup SQLite Tables
export const initDb = async () => {
  try {
    await dbRun(`
      CREATE TABLE IF NOT EXISTS documents (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        userId TEXT NOT NULL,
        isArchived INTEGER DEFAULT 0,
        parentDocument TEXT,
        content TEXT,
        coverImage TEXT,
        icon TEXT,
        isPublished INTEGER DEFAULT 0,
        "order" REAL,
        updatedAt INTEGER,
        isFavorite INTEGER DEFAULT 0,
        editorFont TEXT,
        fullWidth INTEGER DEFAULT 1,
        smallText INTEGER DEFAULT 0,
        showToc INTEGER DEFAULT 1,
        createdAt INTEGER
      )
    `);

    await dbRun(`
      CREATE TABLE IF NOT EXISTS user_settings (
        userId TEXT PRIMARY KEY,
        editorFont TEXT,
        focusMode INTEGER DEFAULT 0
      )
    `);

    // Create indexes for performance and searchability
    await dbRun(`CREATE INDEX IF NOT EXISTS idx_documents_user ON documents (userId)`);
    await dbRun(`CREATE INDEX IF NOT EXISTS idx_documents_user_parent ON documents (userId, parentDocument)`);

    console.log("SQLite schema created successfully.");
  } catch (error) {
    console.error("Error initializing SQLite database:", error);
    throw error;
  }
};
