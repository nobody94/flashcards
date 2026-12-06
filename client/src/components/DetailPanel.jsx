import { useCallback, useEffect, useState } from 'react';
import { fetchDetail } from '../api.js';

export default function DetailPanel({ word }) {
  const [state, setState] = useState({ status: 'loading' });

  const load = useCallback(() => {
    setState({ status: 'loading' });
    fetchDetail(word)
      .then((data) => setState({ status: 'ok', data }))
      .catch((err) => setState({ status: 'error', message: err.message }));
  }, [word]);

  useEffect(() => {
    load();
  }, [load]);

  const { data } = state;
  const sub = data && [data.pos, data.phonetic].filter(Boolean).join(' · ');

  return (
    <div className="detail pop-card">
      <div className="detail-word">{word}</div>
      {state.status === 'loading' && <div className="detail-meaning">Đang tra nghĩa…</div>}
      {state.status === 'error' && (
        <div className="detail-error">
          <span>{state.message}</span>
          <button className="btn btn-soft btn-sm" onClick={load}>
            Thử lại
          </button>
        </div>
      )}
      {state.status === 'ok' && (
        <>
          {sub && <div className="detail-sub">{sub}</div>}
          <div className="detail-vi">{data.meaning}</div>
          {data.alts.length > 0 && <div className="detail-alts">Nghĩa khác: {data.alts.join(', ')}</div>}
        </>
      )}
    </div>
  );
}
