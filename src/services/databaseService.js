import * as SQLite from 'expo-sqlite';
import { MAX_CONTACTS } from '../constants/appConfig';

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

export async function getContacts() {
  const db = await getDatabase();

  return await db.getAllAsync(
    'SELECT * FROM contacts ORDER BY name COLLATE NOCASE'
  );
}

export async function getContactById(id) {
  const db = await getDatabase();

  return await db.getFirstAsync(
    'SELECT * FROM contacts WHERE id = ?',
    [id]
  );
}

export async function addContact(id, name, phone) {
  const db = await getDatabase();

  const result = await db.runAsync(
    `INSERT INTO contacts (id, name, phone)
     SELECT ?, ?, ?
     WHERE (SELECT COUNT(*) FROM contacts) < ?`,
    [id, name, phone, MAX_CONTACTS]
  );

  if (result.changes === 0) {
    throw new Error(
      `You can only have ${MAX_CONTACTS} trusted contacts.`
    );
  }
}

export async function updateContact(id, name, phone) {
  const db = await getDatabase();

  await db.runAsync(
    `UPDATE contacts
     SET name = ?, phone = ?
     WHERE id = ?`,
    [name, phone, id]
  );
}

export async function deleteContact(id) {
  const db = await getDatabase();

  await db.runAsync(
    'DELETE FROM contacts WHERE id = ?',
    [id]
  );
}