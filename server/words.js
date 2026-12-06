import { Router } from 'express';
import { getDb, getDbError } from './db.js';
import { lookupEnglishInfo, translateToVietnamese } from './dictionary.js';

const MAX_WORDS = 500;
const MAX_LEN = 60;

export function normalizeList(input) {
  const list = Array.isArray(input) ? input : [];
  const seen = new Set();
  const out = [];
  for (const raw of list) {
    if (typeof raw !== 'string') continue;
    const word = raw.trim().replace(/\s+/g, ' ');
    if (!word || word.length > MAX_LEN) continue;
    const key = word.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ word, key });
  }
  return out.slice(0, MAX_WORDS);
}

// Trọng số chọn từ: từ chưa xem = 1, từ đã xem = 0.2 (vẫn có thể lặp lại nhưng ít hơn).
export const WEIGHT_UNSEEN = 1;
export const WEIGHT_SEEN = 0.2;

export function pickWeighted(items, excludeKey = null, rand = Math.random) {
  const pool = items.length > 1 ? items.filter((i) => i.key !== excludeKey) : items;
  if (!pool.length) return null;
  const weights = pool.map((i) => (i.seenCount > 0 ? WEIGHT_SEEN : WEIGHT_UNSEEN));
  let r = rand() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r < 0) return pool[i];
  }
  return pool[pool.length - 1];
}

const router = Router();

router.use((req, res, next) => {
  if (!getDb()) {
    return res.status(503).json({ error: getDbError() || 'Chưa kết nối được cơ sở dữ liệu' });
  }
  next();
});

router.get('/', async (req, res) => {
  const words = await getDb()
    .collection('words')
    .find({}, { projection: { _id: 0, word: 1, seenCount: 1, solved: 1, lastSeenAt: 1, meaning: 1 } })
    .sort({ createdAt: 1 })
    .toArray();
  res.json({ words });
});

// Chọn ngẫu nhiên có trọng số một từ, tránh lặp lại ngay từ vừa xem, rồi ghi nhận đã xem.
router.post('/next', async (req, res) => {
  const excludeKey = typeof req.body?.exclude === 'string' ? req.body.exclude.trim().toLowerCase() : null;
  const col = getDb().collection('words');
  const items = await col.find({}, { projection: { key: 1, word: 1, seenCount: 1 } }).toArray();
  const picked = pickWeighted(items, excludeKey);
  if (!picked) {
    return res.status(404).json({ error: 'Chưa có từ nào. Hãy thêm danh sách từ trước.' });
  }
  await col.updateOne({ key: picked.key }, { $inc: { seenCount: 1 }, $set: { lastSeenAt: new Date() } });
  res.json({ word: picked.word, seenBefore: picked.seenCount > 0 });
});

// Chi tiết một từ: nghĩa tiếng Việt, loại từ, phiên âm. Tra lần đầu rồi lưu cache vào MongoDB.
router.get('/detail', async (req, res) => {
  const word = typeof req.query.word === 'string' ? req.query.word.trim() : '';
  const key = word.toLowerCase();
  if (!key) return res.status(400).json({ error: 'Thiếu từ cần tra' });
  const col = getDb().collection('words');
  const doc = await col.findOne({ key });
  if (!doc) return res.status(404).json({ error: 'Từ này không có trong danh sách' });
  if (doc.meaning) {
    return res.json({ word: doc.word, meaning: doc.meaning, alts: doc.alts || [], phonetic: doc.phonetic || null, pos: doc.pos || null });
  }
  try {
    const [{ meaning, alts }, info] = await Promise.all([translateToVietnamese(doc.word), lookupEnglishInfo(doc.word)]);
    await col.updateOne({ key }, { $set: { meaning, alts, phonetic: info.phonetic, pos: info.pos, detailAt: new Date() } });
    res.json({ word: doc.word, meaning, alts, phonetic: info.phonetic, pos: info.pos });
  } catch (err) {
    console.error('Tra nghĩa lỗi:', err.message);
    res.status(502).json({ error: 'Chưa tra được nghĩa lúc này. Thử lại sau.' });
  }
});

// Xóa lịch sử đã xem: đưa mọi từ về chưa xem. Giữ nguyên danh sách từ và nghĩa đã tra.
router.post('/reset-seen', async (req, res) => {
  const result = await getDb()
    .collection('words')
    .updateMany({}, { $set: { seenCount: 0, lastSeenAt: null, solved: false } });
  res.json({ reset: result.modifiedCount });
});

// Xóa một từ khỏi danh sách (kèm nghĩa đã lưu và dấu đã xem của từ đó).
router.delete('/', async (req, res) => {
  const key = typeof req.query.word === 'string' ? req.query.word.trim().toLowerCase() : '';
  if (!key) return res.status(400).json({ error: 'Thiếu từ cần xóa' });
  const result = await getDb().collection('words').deleteOne({ key });
  if (!result.deletedCount) return res.status(404).json({ error: 'Từ này không có trong danh sách' });
  res.json({ deleted: true });
});

// Ghi nhận người học đã đoán đúng từ này.
router.post('/solved', async (req, res) => {
  const key = typeof req.body?.word === 'string' ? req.body.word.trim().toLowerCase() : '';
  if (!key) return res.status(400).json({ error: 'Thiếu từ cần ghi nhận' });
  await getDb().collection('words').updateOne({ key }, { $set: { solved: true } });
  res.json({ ok: true });
});

router.post('/', async (req, res) => {
  const items = normalizeList(req.body?.words);
  if (!items.length) {
    return res.status(400).json({ error: 'Chưa có từ hợp lệ nào' });
  }
  const col = getDb().collection('words');
  const existing = await col.find({ key: { $in: items.map((i) => i.key) } }, { projection: { key: 1 } }).toArray();
  const have = new Set(existing.map((e) => e.key));
  const fresh = items.filter((i) => !have.has(i.key));
  if (fresh.length) {
    const now = new Date();
    await col.insertMany(
      fresh.map((i) => ({
        word: i.word,
        key: i.key,
        meaning: null,
        seenCount: 0,
        lastSeenAt: null,
        solved: false,
        createdAt: now,
      })),
      { ordered: false }
    );
  }
  res.json({ added: fresh.length, skipped: items.length - fresh.length });
});

export default router;
