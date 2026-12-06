import 'dotenv/config';
import express from 'express';
import { connectDb, getDb, getDbError } from './db.js';
import wordsRouter from './words.js';

const app = express();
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
