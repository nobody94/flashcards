import { useState } from 'react';
import DetailPanel from './DetailPanel.jsx';
import { resetSeen } from '../api.js';

// Tab "Đã xem": mới xem nhất lên đầu. Bấm một từ để xem chi tiết.
export default function SeenList({ words, onChanged }) {
  const [open, setOpen] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState(null);

  const seen = words
    .filter((w) => w.seenCount > 0)
    .sort((a, b) => new Date(b.lastSeenAt || 0) - new Date(a.lastSeenAt || 0));

  async function clearHistory() {
    try {
      await resetSeen();
      setError(null);
      setConfirming(false);
      setOpen(null);
      onChanged();
    } catch (err) {
      setError(err.message);
    }
  }

  if (seen.length === 0) {
    return <p className="empty">Chưa xem từ nào. Các từ bạn đã xem ở mục Học từ vựng sẽ hiện ở đây.</p>;
  }

  return (
    <>
      <div className="seen-head">
        <p className="panel-sub legend">
          <span className="dot good" aria-hidden="true" /> đoán đúng
          <span className="dot bad" aria-hidden="true" /> chưa đoán đúng
        </p>
        {confirming ? (
          <span className="confirm-row pop-card" role="alert">
            Xóa lịch sử đã xem?
            <button className="chip-btn yes" onClick={clearHistory}>
              Xóa
            </button>
            <button className="chip-btn" onClick={() => setConfirming(false)}>
              Hủy
            </button>
          </span>
        ) : (
          <button className="btn btn-soft btn-sm" onClick={() => setConfirming(true)}>
            Xóa lịch sử
          </button>
        )}
      </div>
      {error && <div className="msg error">{error}</div>}
      <ul className="seen-list">
        {seen.map((w, idx) => {
          const isOpen = open === w.word;
          return (
            <li key={w.word} className="pop" style={{ animationDelay: `${Math.min(idx, 10) * 30}ms` }}>
              <button className="seen-item" onClick={() => setOpen(isOpen ? null : w.word)} aria-expanded={isOpen}>
                <span
                  className={'dot ' + (w.solved ? 'good' : 'bad')}
                  role="img"
                  aria-label={w.solved ? 'Đã đoán đúng' : 'Chưa đoán đúng'}
                />
                <span className="seen-word">{w.word}</span>
                {w.meaning && <span className="seen-meaning">{w.meaning}</span>}
              </button>
              {isOpen && <DetailPanel word={w.word} />}
            </li>
          );
        })}
      </ul>
    </>
  );
}
