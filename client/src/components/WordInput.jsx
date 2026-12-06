import { useMemo, useState } from 'react';
import { parseWords } from '../parseWords.js';
import { addWords } from '../api.js';

export default function WordInput({ onAdded }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  const items = useMemo(() => parseWords(text), [text]);
  const unique = items.filter((i) => !i.dup);
  const dupCount = items.length - unique.length;

  function change(e) {
    setText(e.target.value);
    setMsg(null);
  }

  async function submit() {
    if (!unique.length) {
      setMsg({ type: 'error', text: 'Nhập ít nhất một từ trước đã' });
      return;
    }
    setBusy(true);
    try {
      const res = await addWords(unique.map((i) => i.word));
      const skipped = res.skipped ? `, bỏ qua ${res.skipped} từ đã có` : '';
      setMsg({ type: 'ok', text: `Đã thêm ${res.added} từ${skipped}` });
      setText('');
      onAdded();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel">
      <h2 className="panel-title">Thêm danh sách từ</h2>
      <p className="panel-sub">Nhập các từ tiếng Anh, cách nhau bằng dấu phẩy.</p>
      <textarea
        className="textarea"
        value={text}
        onChange={change}
        placeholder="apple, banana, river, window"
        aria-label="Danh sách từ"
      />
      <div className="preview-label">
        {items.length
          ? `Xem trước: ${unique.length} từ${dupCount ? ` (${dupCount} từ trùng sẽ bỏ)` : ''}`
          : ''}
      </div>
      <div className="chips">
        {items.length ? (
          items.map((i, idx) => (
            <span
              key={idx}
              className={'chip pop' + (i.dup ? ' dup' : '')}
              style={{ animationDelay: `${Math.min(idx, 10) * 30}ms` }}
            >
              {i.word}
            </span>
          ))
        ) : null}
      </div>
      <div className="row">
        <button className="btn btn-primary" onClick={submit} disabled={busy}>
          {busy ? 'Đang lưu…' : 'Thêm vào danh sách'}
        </button>
      </div>
      <div className={'msg ' + (msg?.type || '')} role="status">
        {msg?.text}
      </div>
      <p className="note">Từ trùng nhau chỉ lưu một lần. Từ đã có trong danh sách sẽ được bỏ qua.</p>
    </section>
  );
}
