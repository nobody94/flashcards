// Tra nghĩa tiếng Việt (MyMemory, miễn phí, không cần key) và loại từ/phiên âm (dictionaryapi.dev).
const TIMEOUT_MS = 8000;

const POS_VI = {
  noun: 'danh từ',
  verb: 'động từ',
  adjective: 'tính từ',
  adverb: 'trạng từ',
  preposition: 'giới từ',
  pronoun: 'đại từ',
  conjunction: 'liên từ',
  interjection: 'thán từ',
  determiner: 'hạn định từ',
  exclamation: 'thán từ',
};

function decodeEntities(s) {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function clean(s) {
  return decodeEntities(String(s || '')).trim();
}

async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function translateToVietnamese(word) {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(word)}&langpair=en|vi`;
  const data = await getJson(url);
  if (Number(data.responseStatus) !== 200) {
    throw new Error(data.responseDetails || 'Dịch vụ dịch từ không phản hồi');
  }
  const meaning = clean(data.responseData?.translatedText);
  if (!meaning || meaning.toLowerCase() === word.toLowerCase()) {
    throw new Error('Chưa tra được nghĩa của từ này');
  }
  // Nghĩa khác: chỉ lấy bản dịch của đúng từ khóa, bỏ trùng và bỏ câu dài.
  const alts = [];
  for (const m of data.matches || []) {
    if (String(m.segment || '').trim().toLowerCase() !== word.toLowerCase()) continue;
    const t = clean(m.translation);
    const lower = t.toLowerCase();
    if (!t || t.length > 40 || /\d/.test(t) || lower === meaning.toLowerCase() || lower === word.toLowerCase()) continue;
    if (!alts.some((a) => a.toLowerCase() === lower)) alts.push(t);
    if (alts.length >= 2) break;
  }
  return { meaning, alts };
}

// Không bắt buộc: lỗi hoặc không có dữ liệu thì bỏ qua.
export async function lookupEnglishInfo(word) {
  try {
    const data = await getJson(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
    const entry = Array.isArray(data) ? data[0] : null;
    if (!entry) return { phonetic: null, pos: null };
    const phonetic = entry.phonetic || entry.phonetics?.find((p) => p.text)?.text || null;
    const rawPos = entry.meanings?.[0]?.partOfSpeech || null;
    return { phonetic, pos: rawPos ? POS_VI[rawPos] || rawPos : null };
  } catch {
    return { phonetic: null, pos: null };
  }
}
