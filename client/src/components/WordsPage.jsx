import { useState } from 'react';
import SeenList from './SeenList.jsx';
import SavedList from './SavedList.jsx';

// Trang Danh sách từ: hai tab "Đã xem" và "Đã thêm".
export default function WordsPage({ words, onChanged }) {
  const [tab, setTab] = useState('seen');
  const seenCount = words.filter((w) => w.seenCount > 0).length;

  const tabs = [
    { id: 'seen', label: `Đã xem (${seenCount})` },
    { id: 'added', label: `Đã thêm (${words.length})` },
  ];

  return (
    <section className="panel">
      <div className="tabs" role="tablist" aria-label="Danh sách từ">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls="tab-panel"
            className={'tab' + (tab === t.id ? ' active' : '')}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div id="tab-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="pop-card" key={tab}>
        {tab === 'seen' ? <SeenList words={words} onChanged={onChanged} /> : <SavedList words={words} onChanged={onChanged} />}
      </div>
    </section>
  );
}
