import { useEffect, useRef } from 'react';
import { isLetter, letterSlots } from '../guess.js';

function setAt(arr, index, value) {
  const next = [...arr];
  next[index] = value;
  return next;
}

// onChange nhận một hàm cập nhật (prev) => next, để gõ nhanh không bị mất chữ.
// Hàng ô chữ cái: mỗi chữ cái là một ô nhập. Dấu cách là khoảng trống,
// ký tự khác (-, ') hiện cố định và không phải gõ.
export default function LetterBoxes({
  word,
  values,
  onChange,
  onEnter,
  status = 'idle',
  disabled = false,
  shaking = false,
  onShakeEnd,
}) {
  const refs = useRef([]);
  const total = letterSlots(word).length;

  useEffect(() => {
    refs.current[0]?.focus();
  }, [word]);

  function focusSlot(i) {
    const el = refs.current[Math.max(0, Math.min(total - 1, i))];
    el?.focus();
  }

  function handleChange(slot, e) {
    const typed = Array.from(e.target.value).filter(isLetter).pop() || '';
    onChange((prev) => setAt(prev, slot, typed));
    if (typed) focusSlot(slot + 1);
  }

  function handleKeyDown(slot, e) {
    if (e.key.length === 1 && isLetter(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // Xử lý ở đây (không chờ onChange) để gõ lại đúng chữ đang có trong ô vẫn nhảy sang ô kế.
      e.preventDefault();
      onChange((prev) => setAt(prev, slot, e.key));
      focusSlot(slot + 1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      onEnter?.();
    } else if (e.key === 'Backspace' && !values[slot] && slot > 0) {
      e.preventDefault();
      onChange((prev) => setAt(prev, slot - 1, ''));
      focusSlot(slot - 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focusSlot(slot - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      focusSlot(slot + 1);
    }
  }

  function handlePaste(slot, e) {
    const chars = Array.from(e.clipboardData.getData('text')).filter(isLetter);
    if (!chars.length) return;
    e.preventDefault();
    onChange((prev) => {
      const next = [...prev];
      chars.forEach((ch, k) => {
        if (slot + k < total) next[slot + k] = ch;
      });
      return next;
    });
    focusSlot(Math.min(slot + chars.length, total - 1));
  }

  let slot = -1;
  return (
    <div
      className={`boxes ${status === 'bad' ? 'bad' : ''} ${status === 'good' ? 'good' : ''} ${shaking ? 'shaking' : ''}`}
      onAnimationEnd={(e) => {
        if (e.animationName === 'shake') onShakeEnd?.();
      }}
      role="group"
      aria-label={`Từ có ${total} chữ cái`}
    >
      {Array.from(word).map((ch, idx) => {
        if (ch === ' ') return <span key={idx} className="box-gap" />;
        if (!isLetter(ch)) {
          return (
            <span key={idx} className="box-fixed">
              {ch}
            </span>
          );
        }
        slot += 1;
        const s = slot;
        return (
          <input
            key={idx}
            ref={(el) => (refs.current[s] = el)}
            className="box"
            style={{ animationDelay: `${Math.min(s, 10) * 40}ms` }}
            value={values[s] || ''}
            disabled={disabled}
            onChange={(e) => handleChange(s, e)}
            onKeyDown={(e) => handleKeyDown(s, e)}
            onPaste={(e) => handlePaste(s, e)}
            onFocus={(e) => e.target.select()}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            aria-label={`Chữ cái thứ ${s + 1}`}
          />
        );
      })}
    </div>
  );
}
