import { useState } from 'react';
import GuessCard from './GuessCard.jsx';
import { nextWord } from '../api.js';
import { canSpeak, speak } from '../speak.js';
import { ROUTES } from '../useHashRoute.js';

export default function Flashcard({ hasWords, onSeen }) {
  const [current, setCurrent] = useState(null);
  const [busy, setBusy] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState(null);

  function read(word) {
    if (!canSpeak()) {
      setError('Trình duyệt này không hỗ trợ phát âm.');
      return;
    }
    setSpeaking(true);
    speak(word, () => setSpeaking(false));
  }

  async function next() {
    setBusy(true);
    try {
      const res = await nextWord(current?.word);
      setCurrent({ word: res.word, n: (current?.n || 0) + 1 });
      setError(null);
      onSeen();
      read(res.word);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel card-area">
      {!current ? (
        <>
          <div className="card-empty">
            <p className={hasWords ? 'ready-title' : 'panel-sub'}>
              {hasWords ? (
                'Bạn đã sẵn sàng học từ vựng chưa?'
              ) : (
                <>
                  Chưa có từ nào. Hãy thêm danh sách từ ở <a href={'#' + ROUTES.home}>trang chủ</a>.
                </>
              )}
            </p>
          </div>
          <div className="row center">
            <button className="btn btn-primary" onClick={next} disabled={busy || !hasWords}>
              Bắt đầu
            </button>
          </div>
        </>
      ) : (
        <GuessCard
          key={current.n}
          word={current.word}
          onNext={next}
          busy={busy}
          onRead={() => read(current.word)}
          speaking={speaking}        />
      )}
      {error && <div className="msg error">{error}</div>}
    </section>
  );
}
