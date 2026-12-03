'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import css from './Header.module.css';

export default function HeaderSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [text, setText] = useState(searchParams.get('q') ?? '');

  // через 0.4с після останнього символу пишемо запит в URL
  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const value = text.trim();
      if (value) params.set('q', value);
      else params.delete('q');

      if (params.toString() !== window.location.search.slice(1)) {
        router.replace(`${pathname}?${params}`, { scroll: false });
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [text, pathname, router]);

  return (
    <label className={css.search}>
      <Search size={16} className={css.searchIcon} />
      <input
        type="search"
        className={css.searchInput}
        placeholder="Пошук за адресою, напр. Хрещатик"
        aria-label="Пошук"
        value={text}
        onChange={e => setText(e.target.value)}
      />
    </label>
  );
}
