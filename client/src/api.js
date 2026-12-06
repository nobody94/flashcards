// Khi deploy, giao diện và server ở hai địa chỉ khác nhau: đặt VITE_API_URL (ví dụ https://ten-ban.onrender.com).
// Để trống thì gọi cùng địa chỉ (lúc phát triển, Vite chuyển /api sang server).
const BASE = String(import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

async function request(url, options) {
  let res;
  try {
    res = await fetch(BASE + url, options);
  } catch {
    throw new Error('Không kết nối được server. Hãy kiểm tra server đã chạy chưa.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Có lỗi xảy ra');
  return data;
}

export function fetchWords() {
  return request('/api/words');
}

export function nextWord(exclude) {
  return request('/api/words/next', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ exclude }),
  });
}

export function fetchDetail(word) {
  return request('/api/words/detail?word=' + encodeURIComponent(word));
}

export function resetSeen() {
  return request('/api/words/reset-seen', { method: 'POST' });
}

export function deleteWord(word) {
  return request('/api/words?word=' + encodeURIComponent(word), { method: 'DELETE' });
}

export function markSolved(word) {
  return request('/api/words/solved', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ word }),
  });
}

export function addWords(words) {
  return request('/api/words', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ words }),
  });
}
