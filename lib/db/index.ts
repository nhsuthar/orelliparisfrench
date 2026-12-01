import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from './schema';

let pool: mysql.Pool | null = null;
let dbInstance: any = null;

export function getDb() {
  if (dbInstance) return dbInstance;

  const connectionUri = process.env.DATABASE_URL;

  if (connectionUri) {
    try {
      pool = mysql.createPool({
        uri: connectionUri,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
      });
      dbInstance = drizzle(pool, { schema, mode: 'default' });
      return dbInstance;
    } catch (err) {
      console.warn('MySQL connection failed, falling back to mock repository:', err);
    }
  }

  return null;
}

export const db = getDb();
export * from './schema';
