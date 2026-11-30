import Database from 'better-sqlite3';
import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function initializeDatabase() {
    // 1. Instantiate directly with new Database() instead of .open()
    const db =  Database(path.join(__dirname, "instagram_clone.db"));

    // 2. Enable foreign keys and WAL mode using .pragma()
    db.pragma('foreign_keys = ON');
    db.pragma('journal_mode = WAL');

    // 3. Read and execute schema synchronously
    const schema = readFileSync(path.join(__dirname, "schema.sql"), "utf-8");
    db.exec(schema);
    
    console.log("Database Ready");
    return db;
}
