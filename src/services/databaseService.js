import * as SQLite from 'expo-sqlite';

let databasePromise;

export function getDatabase() {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync('safelink.db');
  }

  return databasePromise;
}

export async function initializeDatabase() {
  const db = await getDatabase();

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      name TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contacts (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL UNIQUE
    );
  `);
}

export async function getProfile() {
  const db = await getDatabase();

  return await db.getFirstAsync(
    'SELECT * FROM profile WHERE id = 1'
  );
}

export async function saveProfile(name) {
  const db = await getDatabase();

  await db.runAsync(
    `INSERT INTO profile (id, name)
     VALUES (1, ?)
     ON CONFLICT(id) DO UPDATE SET name = excluded.name`,
    [name]
  );
}