import dns from 'node:dns';
import { MongoClient } from 'mongodb';

// Một số mạng/router không tra được bản ghi SRV của mongodb+srv.
// Đặt MONGODB_DNS=8.8.8.8,1.1.1.1 trong .env để dùng DNS công cộng.
if (process.env.MONGODB_DNS) {
  dns.setServers(process.env.MONGODB_DNS.split(',').map((s) => s.trim()).filter(Boolean));
}

let client = null;
let db = null;
let lastError = null;

export async function connectDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    lastError = 'Chưa có MONGODB_URI trong file .env';
    return null;
  }
  try {
    client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
    await client.connect();
    db = client.db(process.env.MONGODB_DB || 'reading_english');
    await db.collection('words').createIndex({ key: 1 }, { unique: true });
    lastError = null;
    return db;
  } catch (err) {
    db = null;
    lastError = 'Không kết nối được MongoDB: ' + err.message;
    return null;
  }
}

export function getDb() {
  return db;
}

export function getDbError() {
  return lastError;
}
