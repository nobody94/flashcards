const IS_LETTER = /[\p{L}\p{N}]/u;

export function isLetter(ch) {
  return IS_LETTER.test(ch);
}

// Các chữ cái/chữ số của từ (bỏ dấu cách, gạch nối, dấu nháy), viết thường.
export function letterSlots(word) {
  return Array.from(word)
    .filter(isLetter)
    .map((ch) => ch.toLowerCase());
}

export function isComplete(values, word) {
  const n = letterSlots(word).length;
  for (let i = 0; i < n; i++) if (!values[i]) return false;
  return true;
}

export function isCorrect(values, word) {
  const slots = letterSlots(word);
  return slots.every((ch, i) => (values[i] || '').toLowerCase() === ch);
}
