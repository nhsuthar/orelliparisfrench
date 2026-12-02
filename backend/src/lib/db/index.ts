import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from './schema.js';

declare global {
  var __mysqlPool: mysql.Pool | undefined;
  var __drizzleDb: any | undefined;
}

function safeDecodeUriPart(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function buildMysqlPoolOptions(connectionUri: string): mysql.PoolOptions {
  const baseOptions: mysql.PoolOptions = {
    waitForConnections: true,
    connectionLimit: 20,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
  };

  const schemeMatch = connectionUri.match(/^mysql2?:\/\//i);
  if (schemeMatch) {
    const rest = connectionUri.slice(schemeMatch[0].length);
    const atIdx = rest.lastIndexOf('@');
    if (atIdx !== -1) {
      const creds = rest.slice(0, atIdx);
      const hostAndDb = rest.slice(atIdx + 1);
      const colonIdx = creds.indexOf(':');
      const user = colonIdx === -1 ? creds : creds.slice(0, colonIdx);
      const password = colonIdx === -1 ? '' : creds.slice(colonIdx + 1);

      try {
        const parsedHost = new URL(`mysql://${hostAndDb}`);
        const database = parsedHost.pathname.replace(/^\//, '');
        return {
          ...baseOptions,
          host: parsedHost.hostname,
          port: parsedHost.port ? Number(parsedHost.port) : 3306,
          user: safeDecodeUriPart(user),
          password: safeDecodeUriPart(password),
          ...(database ? { database: safeDecodeUriPart(database) } : {}),
        };
      } catch {
        // Fall through to standard uri option below
      }
    }
  }

  return {
    ...baseOptions,
    uri: connectionUri,
  };
}

export function getPool(): mysql.Pool | null {
  if (globalThis.__mysqlPool) return globalThis.__mysqlPool;

  const connectionUri = process.env.DATABASE_URL;
  if (!connectionUri) return null;

  const pool = mysql.createPool(buildMysqlPoolOptions(connectionUri));

  if (process.env.NODE_ENV !== 'production') {
    globalThis.__mysqlPool = pool;
  } else {
    globalThis.__mysqlPool = pool;
  }

  return pool;
}

export function requirePool(): mysql.Pool {
  const pool = getPool();
  if (!pool) {
    throw new Error(
      'DATABASE_URL environment variable is not configured. MySQL storage requires DATABASE_URL.'
    );
  }
  return pool;
}

export function getDb() {
  if (globalThis.__drizzleDb) return globalThis.__drizzleDb;

  const pool = getPool();
  if (!pool) return null;

  const dbInstance = drizzle(pool, { schema, mode: 'default' });
  globalThis.__drizzleDb = dbInstance;
  return dbInstance;
}

export const db = getDb();
export * from './schema.js';
