import { useState } from 'react';
import LetterBoxes from './LetterBoxes.jsx';
import DetailPanel from './DetailPanel.jsx';
import { isComplete, isCorrect } from '../guess.js';
import { markSolved } from '../api.js';

const MAX_WRONG = 3;

export default function GuessCard({ word, onNext, busy, onRead, speaking }) {
  const [values, setValues] = useState([]);
  const [wrong, setWrong] = useState(0);
  const [status, setStatus] = useState('idle');
  const [shaking, setShaking] = useState(false);
  const [info, setInfo] = useState(null);
  const [showDetail, setShowDetail] = useState(false);

  const solved = status === 'good';
  const canPeek = wrong >= MAX_WRONG && !solved;

  function edit(updater) {
    setValues(updater);
    if (status === 'bad') setStatus('idle');
    setInfo(null);
  }

  function check() {
    if (solved) return;
    if (!isComplete(values, word)) {
      setInfo({ type: 'error', text: 'Điền đủ các ô trước khi kiểm tra' });
      return;
    }
    if (isCorrect(values, word)) {
      setStatus('good');
      setInfo({ type: 'ok', text: 'Chính xác!' });
      setShowDetail(true);
      markSolved(word).catch(() => {});
      return;
    }
    const n = wrong + 1;
    setWrong(n);
    setStatus('bad');
    setShaking(true);
    setInfo({
      type: 'error',
      text: n >= MAX_WRONG ? `Sai ${n}/${MAX_WRONG} - bạn có thể xem chi tiết` : `Sai ${n}/${MAX_WRONG}`,
    });
  }

  return (
    <div className="card flip-in">
      <button
        className={'sound' + (speaking ? ' speaking' : '')}
        onClick={onRead}
        aria-label="Đọc từ"
      >
        <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M11 5 6 9H3v6h3l5 4V5z" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.5 5.5a9 9 0 0 1 0 13" />
        </svg>
      </button>
      <p className="hint">Nghe và gõ từ vào các ô</p>
      <LetterBoxes
        word={word}
        values={values}
        onChange={edit}
        onEnter={check}
        status={status}
        disabled={solved}
        shaking={shaking}
        onShakeEnd={() => setShaking(false)}
      />
      <div className={'msg ' + (info?.type || '')} role="status">
        {info?.text}
      </div>

      {showDetail && <DetailPanel word={word} />}

      <div className="row center">
        {!solved && (
          <button className="btn btn-primary" onClick={check}>
            Kiểm tra
          </button>
        )}
        {canPeek && !showDetail && (
          <button className="btn btn-outline pop-card" onClick={() => setShowDetail(true)}>
            Chi tiết
          </button>
        )}
        <button className="btn btn-soft" onClick={onNext} disabled={busy}>
          Từ tiếp theo
        </button>
      </div>
    </div>
  );
}
