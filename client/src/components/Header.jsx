import { ROUTES } from '../useHashRoute.js';

const LINKS = [
  { path: ROUTES.learn, label: 'Học từ vựng' },
  { path: ROUTES.list, label: 'Danh sách từ' },
];

export default function Header({ route }) {
  return (
    <header className="top">
      <a className="logo" href={'#' + ROUTES.home}>
        Thẻ từ vựng
      </a>
      <nav className="top-right" aria-label="Điều hướng">
        {LINKS.map((l) => (
          <a
            key={l.path}
            className={'nav-link' + (route === l.path ? ' active' : '')}
            href={'#' + l.path}
            aria-current={route === l.path ? 'page' : undefined}
          >
            {l.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
