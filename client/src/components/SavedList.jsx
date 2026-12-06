import { useState } from 'react';
import { ROUTES } from '../useHashRoute.js';
import { deleteWord } from '../api.js';

// Toàn bộ từ đã lưu. Bấm dấu x để xóa, có bước xác nhận vì xóa là xóa hẳn.
export default function SavedList({ words, onChanged }) {
  const [confirming, setConfirming] = useState(null);
  const [leaving, setLeaving] = useState(null);
  const [error, setError] = useState(null);

  async function remove(word) {
    try {
      await deleteWord(word);
      setError(null);
      setConfirming(null);
      setLeaving(word);
      setTimeout(() => {
        setLeaving(null);
        onChanged();
      }, 180);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      {error && <div className="msg error">{error}</div>}
      {words.length ? (
        <div className="chips">
          {words.map((w, idx) =>
            confirming === w.word ? (
              <span key={w.word} className="chip confirm pop-card" role="alert">
                Xóa “{w.word}”?
                <button className="chip-btn yes" onClick={() => remove(w.word)}>
                  Xóa
                </button>
                <button className="chip-btn" onClick={() => setConfirming(null)}>
                  Hủy
                </button>
              </span>
            ) : (
              <span
                key={w.word}
                className={'chip pop' + (leaving === w.word ? ' leaving' : '')}
                style={{ animationDelay: `${Math.min(idx, 10) * 30}ms` }}
              >
                {w.word}
                <button
                  className="chip-x"
                  onClick={() => setConfirming(w.word)}
                  aria-label={`Xóa từ ${w.word}`}
                  title="Xóa từ này"
                >
                  <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6 6 18" />
                  </svg>
                </button>
              </span>
            )
          )}
        </div>
      ) : (
        <p className="empty">
          Chưa có từ nào. Hãy thêm danh sách ở <a href={'#' + ROUTES.home}>trang chủ</a>.
        </p>
      )}
    </>
  );
}
