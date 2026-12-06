import { useEffect, useState } from 'react';

// Định tuyến đơn giản bằng hash: #/ (trang chủ), #/hoc, #/danh-sach
export const ROUTES = {
  home: '/',
  learn: '/hoc',
  list: '/danh-sach',
};

function current() {
  const path = window.location.hash.replace(/^#/, '') || '/';
  return Object.values(ROUTES).includes(path) ? path : '/';
}

export function useHashRoute() {
  const [route, setRoute] = useState(current);
  useEffect(() => {
    const onChange = () => setRoute(current());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
