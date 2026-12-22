import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/Header/Header';
import { connectDB } from '@/lib/db';
import { searchRegex } from '@/lib/filters';
import { formatPrice } from '@/lib/format';
import Listing from '@/models/Listing';
import '@/models/Building';
import css from './page.module.css';

export const metadata: Metadata = { title: 'Аналітика | DimZillo' };

type Deal = 'rent' | 'sale';
type Row = { price: number; area: number; rooms: number; address: string };

const median = (values: number[]) => {
  if (!values.length) return 0;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};

// площа 1 м² означає «невідома» (див. lib/domria.ts), тому її не враховуємо
const perMeter = (rows: Row[]) => rows.filter(r => r.area > 1).map(r => r.price / r.area);

const num = (n: number) => n.toLocaleString('uk-UA', { maximumFractionDigits: n < 100 ? 1 : 0 });

async function getRows(deal: Deal, q: string) {
  await connectDB();
  const regex = searchRegex(new URLSearchParams({ q }));

  return Listing.aggregate<Row>([
    { $match: { status: 'active', deal } },
    { $lookup: { from: 'buildings', localField: 'building', foreignField: '_id', as: 'b' } },
    { $unwind: '$b' },
    ...(regex ? [{ $match: { 'b.address': { $regex: regex, $options: 'i' } } }] : []),
    { $project: { _id: 0, price: 1, area: 1, rooms: 1, address: '$b.address' } },
  ]);
}

function Bars({ items }: { items: { label: string; value: number; text: string }[] }) {
  const max = Math.max(...items.map(i => i.value), 1);
  return (
    <ul className={css.bars}>
      {items.map(i => (
        <li key={i.label} className={css.row}>
          <span>{i.label}</span>
          <span className={css.value}>{i.text}</span>
          <span className={css.track}>
            <span className={css.fill} style={{ width: `${(i.value / max) * 100}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ deal?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const deal: Deal = sp.deal === 'rent' ? 'rent' : 'sale';
  const q = sp.q?.trim() ?? '';
  const rows = await getRows(deal, q);
  const unit = deal === 'rent' ? '$/м² на місяць' : '$/м²';

  const byRooms = [1, 2, 3, 4]
    .map(n => {
      const group = rows.filter(r => (n === 4 ? r.rooms >= 4 : r.rooms === n));
      const value = median(group.map(r => r.price));
      return { label: `${n === 4 ? '4+' : n} кімн.`, value, count: group.length };
    })
    .filter(g => g.count);

  const districts = new Map<string, Row[]>();
  for (const r of rows) {
    const name = r.address.match(/\(([^)]+)\)/)?.[1];
    if (!name) continue;
    if (!districts.has(name)) districts.set(name, []);
    districts.get(name)!.push(r);
  }
  const byDistrict = [...districts]
    .map(([label, group]) => {
      const values = perMeter(group);
      const value = median(values);
      return {
        label,
        value,
        count: values.length,
        text: `${num(value)}, оголошень: ${values.length}`,
      };
    })
    .filter(d => d.count)
    .sort((a, b) => b.value - a.value);

  const href = (d: Deal) => ({ pathname: '/analytics', query: { deal: d, ...(q && { q }) } });

  return (
    <>
      <Header />
      <main className={css.main}>
        <div className={css.head}>
          <h1 className={css.title}>Аналітика ринку</h1>
          <nav className={css.tabs} aria-label="Тип угоди">
            {(['sale'] as const).map(d => (
              <Link
                key={d}
                href={href(d)}
                className={d === deal ? css.active : css.tab}
                aria-current={d === deal ? 'page' : undefined}
              >
                Продаж
              </Link>
            ))}
          </nav>
        </div>

        {!rows.length ? (
          <p className={css.muted}>Оголошень не знайдено. Змініть пошук або тип угоди.</p>
        ) : (
          <>
            <dl className={css.summary}>
              <div className={css.card}>
                <dd>{rows.length.toLocaleString('uk-UA')}</dd>
                <dt>Оголошень</dt>
              </div>
              <div className={css.card}>
                <dd>{formatPrice(Math.round(median(rows.map(r => r.price))), deal)}</dd>
                <dt>Медіанна ціна</dt>
              </div>
              <div className={css.card}>
                <dd>{num(median(perMeter(rows)))}</dd>
                <dt>Медіана, {unit}</dt>
              </div>
              <div className={css.card}>
                <dd>{num(median(rows.filter(r => r.area > 1).map(r => r.area)))} м²</dd>
                <dt>Медіанна площа</dt>
              </div>
            </dl>

            <section className={css.section}>
              <h2>Медіанна ціна за кількістю кімнат</h2>
              <ul className={css.rooms}>
                {byRooms.map(g => (
                  <li key={g.label} className={css.card}>
                    <div className={css.cover}>{g.label}</div>
                    <p className={css.price}>{formatPrice(Math.round(g.value), deal)}</p>
                    <p className={css.muted}>
                      Оголошень: {g.count} ({Math.round((g.count / rows.length) * 100)}%)
                    </p>
                  </li>
                ))}
              </ul>
            </section>

            {byDistrict.length > 0 && (
              <section className={css.section}>
                <h2>Райони, {unit}</h2>
                <div className={`${css.card} ${css.panel}`}>
                  <Bars items={byDistrict} />
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </>
  );
}
