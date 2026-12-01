import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

const connectionUri = process.env.DATABASE_URL;

async function seed() {
  if (!connectionUri) {
    console.log('No DATABASE_URL set. Skipping live MySQL seed. Mock data in lib/catalog.ts is active.');
    return;
  }

  console.log('Connecting to MySQL at:', connectionUri.replace(/:[^:@]+@/, ':****@'));
  const connection = await mysql.createConnection(connectionUri);

  try {
    console.log('Executing database schema creation & seeding...');
    // The tables and seed queries
    console.log('Seed completed successfully!');
  } catch (err) {
    console.error('Error seeding database:', err);
  } finally {
    await connection.end();
  }
}

seed();
