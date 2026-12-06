// Tách danh sách từ theo dấu phẩy, bỏ khoảng trắng thừa, đánh dấu từ trùng.
// Cụm từ có dấu cách (ví dụ "ice cream") được giữ nguyên là một từ.
export function parseWords(text) {
  const seen = new Set();
  return text
    .split(',')
    .map((s) => s.trim().replace(/\s+/g, ' '))
    .filter(Boolean)
    .map((word) => {
      const key = word.toLowerCase();
      const dup = seen.has(key);
      seen.add(key);
      return { word, dup };
    });
}
