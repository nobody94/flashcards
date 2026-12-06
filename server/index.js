import 'dotenv/config';
import express from 'express';
import { connectDb, getDb, getDbError } from './db.js';
import wordsRouter from './words.js';

const app = express();

// CORS: chỉ cho các địa chỉ trong CORS_ORIGIN (cách nhau bằng dấu phẩy) gọi API từ trình duyệt.
// Không đặt CORS_ORIGIN thì không bật CORS (lúc phát triển dùng proxy của Vite nên không cần).
const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((s) => s.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Max-Age', '86400');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.use(express.json({ limit: '200kb' }));

app.get('/api/health', (req, res) => {
  res.json({ ok: true, db: Boolean(getDb()), error: getDbError() });
});

app.use('/api/words', wordsRouter);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Lỗi máy chủ' });
});

const port = Number(process.env.PORT) || 3001;
app.listen(port, async () => {
  console.log(`Server chạy tại http://localhost:${port}`);
  const db = await connectDb();
  console.log(db ? 'Đã kết nối MongoDB' : getDbError());
});
