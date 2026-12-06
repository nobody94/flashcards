// Phát âm tiếng Anh bằng Web Speech API của trình duyệt (miễn phí, không cần mạng).
// Chấm điểm giọng: ưu tiên giọng tự nhiên (neural/online) và giọng Mỹ.
function scoreVoice(v) {
  const name = v.name.toLowerCase();
  let s = 0;
  if (v.lang === 'en-US') s += 10;
  else if (v.lang.toLowerCase().startsWith('en')) s += 5;
  else return -1;
  if (/natural|neural|online/.test(name)) s += 100; // Edge: Aria, Jenny, Guy...
  if (/google us english|samantha|ava|allison|aria|jenny/.test(name)) s += 50;
  if (!v.localService) s += 5;
  return s;
}

function pickVoice() {
  const voices = window.speechSynthesis.getVoices();
  let best = null;
  let bestScore = -1;
  for (const v of voices) {
    const s = scoreVoice(v);
    if (s > bestScore) {
      best = v;
      bestScore = s;
    }
  }
  return best;
}

export function canSpeak() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speak(text, onEnd) {
  if (!canSpeak()) return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  u.rate = 0.85;
  const voice = pickVoice();
  if (voice) u.voice = voice;
  u.onend = () => onEnd?.();
  u.onerror = () => onEnd?.();
  window.speechSynthesis.speak(u);
  return true;
}
