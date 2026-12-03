'use client';

import { useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { SlidersHorizontal, X } from 'lucide-react';
import css from './FiltersBar.module.css';

const KEYS = ['rooms', 'minPrice', 'maxPrice'] as const;

export default function FiltersBar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [open, setOpen] = useState(false);
  const [rooms, setRooms] = useState(searchParams.get('rooms') ?? '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') ?? '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') ?? '');

  // скільки фільтрів зараз активні (для цифри на кнопці)
  const activeCount = KEYS.filter(k => searchParams.get(k)).length;

  const apply = (values: Record<(typeof KEYS)[number], string>) => {
    const params = new URLSearchParams(searchParams.toString());
    KEYS.forEach(k => (values[k] ? params.set(k, values[k]) : params.delete(k)));
    router.replace(`${pathname}?${params}`, { scroll: false });
  };

  const handleSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    apply({ rooms, minPrice, maxPrice });
  };

  const handleReset = () => {
    setRooms('');
    setMinPrice('');
    setMaxPrice('');
    apply({ rooms: '', minPrice: '', maxPrice: '' });
  };

  return (
    <>
      <button
        type="button"
        className={`${css.toggle} ${open ? css.toggleHidden : ''}`}
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="filters-panel"
      >
        <SlidersHorizontal size={16} />
        Фільтри
        {activeCount > 0 && <span className={css.badge}>{activeCount}</span>}
      </button>

      <aside
        id="filters-panel"
        className={`${css.panel} ${open ? css.open : ''}`}
        aria-label="Фільтри оголошень"
        inert={!open}
      >
        <header className={css.head}>
          <h2 className={css.title}>Фільтри</h2>
          <button
            type="button"
            className={css.close}
            onClick={() => setOpen(false)}
            aria-label="Закрити"
          >
            <X size={18} />
          </button>
        </header>

        <form className={css.form} onSubmit={handleSubmit}>
          <label className={css.label}>
            Кількість кімнат
            <select className={css.field} value={rooms} onChange={e => setRooms(e.target.value)}>
              <option value="">Будь-яка</option>
              <option value="1">1 кімната</option>
              <option value="2">2 кімнати</option>
              <option value="3">3 кімнати</option>
              <option value="4">4 і більше</option>
            </select>
          </label>

          <label className={css.label}>
            Ціна від, $
            <input
              className={css.field}
              type="number"
              min={0}
              placeholder="0"
              value={minPrice}
              onChange={e => setMinPrice(e.target.value)}
            />
          </label>

          <label className={css.label}>
            Ціна до, $
            <input
              className={css.field}
              type="number"
              min={0}
              placeholder="Без обмежень"
              value={maxPrice}
              onChange={e => setMaxPrice(e.target.value)}
            />
          </label>

          <div className={css.actions}>
            <button type="submit" className={css.apply}>
              Застосувати
            </button>
            <button type="button" className={css.reset} onClick={handleReset}>
              Скинути
            </button>
          </div>
        </form>
      </aside>
    </>
  );
}
