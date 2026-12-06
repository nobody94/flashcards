import { useCallback, useEffect, useState } from 'react';
import Header from './components/Header.jsx';
import WordInput from './components/WordInput.jsx';
import WordsPage from './components/WordsPage.jsx';
import Flashcard from './components/Flashcard.jsx';
import { fetchWords } from './api.js';
import { ROUTES, useHashRoute } from './useHashRoute.js';

export default function App() {
  const route = useHashRoute();
  const [words, setWords] = useState([]);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      const data = await fetchWords();
      setWords(data.words);
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  // Tải lại dữ liệu mỗi khi đổi trang để danh sách luôn mới.
  useEffect(() => {
    load();
  }, [load, route]);

  return (
    <main className="app">
      <Header route={route} />
      {error && (
        <div className="banner-error" role="alert">
          <span>{error}</span>
          <button className="btn btn-soft btn-sm" onClick={load}>
            Thử lại
          </button>
        </div>
      )}
      {route === ROUTES.home && <WordInput onAdded={load} />}
      {route === ROUTES.learn && <Flashcard hasWords={words.length > 0} onSeen={load} />}
      {route === ROUTES.list && <WordsPage words={words} onChanged={load} />}
    </main>
  );
}
