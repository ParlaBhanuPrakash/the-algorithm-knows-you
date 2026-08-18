import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.resolve(__dirname, "../../data/algo.db");

let db: Database.Database;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    initTables(db);
  }
  return db;
}

function initTables(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT,
      avatar_url TEXT,
      bio TEXT,
      preferences TEXT DEFAULT '{}',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reels (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      creator TEXT NOT NULL,
      interaction_type TEXT NOT NULL DEFAULT 'viewed',
      watch_percentage INTEGER NOT NULL DEFAULT 0,
      liked INTEGER DEFAULT 0,
      saved INTEGER DEFAULT 0,
      shared INTEGER DEFAULT 0,
      timestamp TEXT NOT NULL,
      extracted_topics TEXT NOT NULL DEFAULT '[]',
      inferred_concepts TEXT NOT NULL DEFAULT '[]',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reel_interactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      reel_id TEXT NOT NULL,
      interaction_type TEXT NOT NULL,
      timestamp TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (reel_id) REFERENCES reels(id)
    );

    CREATE TABLE IF NOT EXISTS saved_reels (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      reel_id TEXT NOT NULL,
      note TEXT DEFAULT '',
      saved_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (reel_id) REFERENCES reels(id),
      UNIQUE(user_id, reel_id)
    );

    CREATE TABLE IF NOT EXISTS interest_profiles (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      score REAL NOT NULL,
      confidence TEXT NOT NULL,
      supporting_reels TEXT NOT NULL,
      sub_interests TEXT NOT NULL,
      explanation TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS interest_signals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      interest_name TEXT NOT NULL,
      source TEXT NOT NULL,
      strength REAL NOT NULL,
      type TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS recommendations (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      current_reel_id TEXT,
      detected_interest TEXT NOT NULL,
      reason TEXT NOT NULL,
      recommended_topic TEXT NOT NULL,
      category TEXT NOT NULL,
      connection TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      confidence TEXT NOT NULL,
      educational_value TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS recommendation_feedback (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      recommendation_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      feedback_type TEXT NOT NULL,
      timestamp TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (recommendation_id) REFERENCES recommendations(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    -- Indexes for performance
    CREATE INDEX IF NOT EXISTS idx_reels_category ON reels(category);
    CREATE INDEX IF NOT EXISTS idx_reels_creator ON reels(creator);
    CREATE INDEX IF NOT EXISTS idx_reels_timestamp ON reels(timestamp);
    CREATE INDEX IF NOT EXISTS idx_interactions_user ON reel_interactions(user_id);
    CREATE INDEX IF NOT EXISTS idx_interactions_reel ON reel_interactions(reel_id);
    CREATE INDEX IF NOT EXISTS idx_interest_profiles_user ON interest_profiles(user_id);
    CREATE INDEX IF NOT EXISTS idx_recommendations_user ON recommendations(user_id);
    CREATE INDEX IF NOT EXISTS idx_recommendations_category ON recommendations(category);
    CREATE INDEX IF NOT EXISTS idx_feedback_user ON recommendation_feedback(user_id);
    CREATE INDEX IF NOT EXISTS idx_feedback_recommendation ON recommendation_feedback(recommendation_id);
    CREATE INDEX IF NOT EXISTS idx_saved_reels_user ON saved_reels(user_id);
  `);
}

export function closeDb() {
  if (db) {
    db.close();
  }
}
