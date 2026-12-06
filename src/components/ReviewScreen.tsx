import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo, useState } from 'react';
import { db, type Book, type Entry, type Poem } from '../db';
import { useCoupon, useCouponState } from '../lib/coupon';
import {
  computeStreak,
  formatDate,
  formatTime,
  monthKeyOf,
  monthLabel,
  parseKey,
  shiftMonth,
  todayKey,
} from '../lib/date';
import { BookIcon, StarIcon } from './icons';
import { Scribble } from './doodles';
import { Sheet } from './Sheet';

const TYPE_COLOR: Record<Entry['type'], string> = {
  story: '#D98AA0',
  poem: '#A27696',
  writing: '#C98A6A',
};

const BLOB = 'M22 3 C 30 2.8 36.2 8.6 36 16.2 C 35.8 24.4 29.6 29 21.8 29 C 13.2 29 7.6 23.6 7.6 16 C 7.6 8.6 13.8 3.2 22 3';
const BLOB2 = 'M22.4 1.6 C 31 1.8 37.6 8.4 37 16.8 C 36.4 25.6 29.8 30.8 21.4 30.6 C 12.6 30.4 6.4 24.4 6.6 16.2 C 6.8 8.2 13.4 2 22.4 1.6';

export default function ReviewScreen({ flash }: { flash: (m: string) => void }) {
  const today = todayKey();
  const [month, setMonth] = useState(() => monthKeyOf(new Date()));
  const [openDay, setOpenDay] = useState<string | null>(null);
  const coupon = useCouponState();

  const restoreDay = async (date: string) => {
    const r = await useCoupon(date);
    if (r.ok) {
      flash(`${formatDate(date)} 补好了`);
      setOpenDay(null);
    } else {
      flash(r.reason ?? '暂时不能补');
    }
  };

  const entries = useLiveQuery(
    () =>
      db.entries
        .where('date')
        .between(`${month}-01`, `${shiftMonth(month, 1)}-01`, true, false)
        .toArray(),
    [month],
    [] as Entry[]
  );
  const allDates = useLiveQuery(
    async () => (await db.entries.orderBy('date').uniqueKeys()) as string[],
    [],
    [] as string[]
  );
  const books = useLiveQuery(() => db.books.toArray(), [], [] as Book[]);
  const poems = useLiveQuery(() => db.poems.toArray(), [], [] as Poem[]);

  const bookMap = useMemo(() => new Map(books.map((b) => [b.id!, b])), [books]);
  const poemMap = useMemo(() => new Map(poems.map((p) => [p.id!, p])), [poems]);

  const byDay = useMemo(() => {
    const m = new Map<string, Entry[]>();
    entries.forEach((e) => {
      const arr = m.get(e.date) ?? [];
      arr.push(e);
      m.set(e.date, arr);
    });
    return m;
  }, [entries]);

  const [y, mo] = month.split('-').map(Number);
  const offset = (new Date(y, mo - 1, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(y, mo, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const daysChecked = byDay.size;
  const total = entries.length;
  const story = entries.filter((e) => e.type === 'story').length;
  const poemCount = entries.filter((e) => e.type === 'poem').length;
  const writeCount = entries.filter((e) => e.type === 'writing').length;
  const streak = computeStreak(allDates);
  const firstDate = allDates[0] ?? '';
  const maxType = Math.max(story, poemCount, writeCount, 1);

  const weekCounts = useMemo(() => {
    const arr = [0, 0, 0, 0, 0, 0];
    entries.forEach((e) => {
      const day = parseKey(e.date).getDate();
      const idx = Math.floor((day - 1 + offset) / 7);
      if (idx >= 0 && idx < 6) arr[idx]++;
    });
    let last = arr.length - 1;
    while (last > 0 && arr[last] === 0) last--;
    return arr.slice(0, last + 1);
  }, [entries, offset]);
  const maxWeek = Math.max(...weekCounts, 1);

  const topBooks = useMemo(() => {
    const m = new Map<number, number>();
    entries.forEach((e) => {
      if (e.type === 'story' && e.bookId) m.set(e.bookId, (m.get(e.bookId) ?? 0) + 1);
    });
    return [...m.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([id, count]) => ({ id, count, title: bookMap.get(id)?.title ?? '绘本' }));
  }, [entries, bookMap]);

  const summary =
    daysChecked === 0
      ? '这个月还没有记录。读过的书，会一朵一朵开在花园里。'
      : `这个月有 ${daysChecked} 天一起读了书，一共 ${total} 次。${
          topBooks[0] ? `读得最多的是《${topBooks[0].title}》，${topBooks[0].count} 次。` : ''
        }`;

  const dayEntries = openDay ? byDay.get(openDay) ?? [] : [];
  const canGoNext = month < monthKeyOf(new Date());

  return (
    <div className="review">
      <div className="review-eyebrow">回顾</div>
      <div className="review-heading">
        <h1 className="review-title">这个月和娃一起读的</h1>
        <Scribble width={118} color="#E08A9C" />
      </div>

      <div className="card cal-card">
        <div className="cal-top">
          <button className="cal-nav" onClick={() => setMonth(shiftMonth(month, -1))} aria-label="上个月">‹</button>
          <span>{monthLabel(month)}</span>
          <button className="cal-nav" onClick={() => setMonth(shiftMonth(month, 1))} disabled={!canGoNext} aria-label="下个月">›</button>
        </div>
        <div className="cal-week">
          {['一', '二', '三', '四', '五', '六', '日'].map((d) => <span key={d}>{d}</span>)}
        </div>
        <div className="cal-grid">
          {cells.map((d, i) => {
            if (d === null) return <div key={`b${i}`} className="cal-day blank" />;
            const k = `${month}-${String(d).padStart(2, '0')}`;
            const list = byDay.get(k) ?? [];
            const types = [...new Set(list.map((e) => e.type))];
            const isToday = k === today;
            const isFuture = k > today;
            const missed = k < today && list.length === 0 && !!firstDate && k >= firstDate;

            const tally = new Map<string, number>();
            list.forEach((e) => tally.set(e.type, (tally.get(e.type) ?? 0) + 1));
            let dominant: Entry['type'] = 'story';
            let best = -1;
            tally.forEach((n, t) => { if (n > best) { best = n; dominant = t as Entry['type']; } });
            const markColor = list.length ? TYPE_COLOR[dominant] : '#C4667E';
            const rot = ((d % 7) - 3) * 1.2;

            return (
              <button
                key={k}
                className={`cal-day ${isToday ? 'today' : ''} ${list.length ? 'done' : ''} ${missed ? 'missed' : ''} ${isFuture ? 'future' : ''}`}
                onClick={() => !isFuture && setOpenDay(k)}
              >
                {(list.length > 0 || isToday) && (
                  <svg className="cal-mark" viewBox="0 0 44 44" aria-hidden="true">
                    {list.length > 0 && (
                      <>
                        <path d={BLOB} fill={markColor} opacity="0.1" transform={`rotate(${rot} 22 16)`} />
                        <path d={BLOB} stroke={markColor} strokeWidth="1.9" fill="none" strokeLinecap="round" transform={`rotate(${rot} 22 16)`} />
                        <path d={BLOB2} stroke={markColor} strokeWidth="1.1" fill="none" strokeLinecap="round" opacity="0.4" transform={`rotate(${-rot * 1.3} 22 16)`} />
                        {list.length >= 3 && (
                          <path d="M35 1.5 C 35.6 4 36.6 5 39 5.6 C 36.6 6.2 35.6 7.2 35 9.6 C 34.4 7.2 33.4 6.2 31 5.6 C 33.4 5 34.4 4 35 1.5 Z" fill="#E8B44E" />
                        )}
                      </>
                    )}
                    {isToday && list.length === 0 && (
                      <path d={BLOB} stroke="#C4667E" strokeWidth="1.6" strokeDasharray="3 4" fill="none" strokeLinecap="round" transform={`rotate(${rot} 22 16)`} />
                    )}
                  </svg>
                )}
                <span className="cal-num">{d}</span>
                {types.length > 0 ? (
                  <span className="cal-dots">
                    {types.map((t) => <i key={t} style={{ background: TYPE_COLOR[t] }} />)}
                  </span>
                ) : missed ? (
                  <span className="cal-empty-dot" />
                ) : (
                  <span className="cal-dots" />
                )}
              </button>
            );
          })}
        </div>
        <div className="cal-legend">
          {([['故事书', TYPE_COLOR.story], ['古诗', TYPE_COLOR.poem], ['写字', TYPE_COLOR.writing]] as const).map(([l, c]) => (
            <div key={l}><i style={{ background: c }} />{l}</div>
          ))}
          <div><i className="empty" />没读</div>
        </div>
      </div>

      <div className="card dash-stats">
        <div className="dash-stat"><b>{daysChecked}</b><span>打卡天数</span></div>
        <div className="dash-stat"><b>{total}</b><span>记录次数</span></div>
        <div className="dash-stat"><b>{streak}</b><span>连续天数</span></div>
      </div>

      <p className="review-summary">{summary}</p>

      <div className="card">
        <div className="dash-title">都读了些什么</div>
        {([['故事书', story, TYPE_COLOR.story], ['古诗', poemCount, TYPE_COLOR.poem], ['写字', writeCount, TYPE_COLOR.writing]] as const).map(([label, n, color]) => (
          <div key={label} className="type-row">
            <span className="type-name">{label}</span>
            <span className="type-bar"><span style={{ width: `${(n / maxType) * 100}%`, background: color }} /></span>
            <span className="type-count">{n}</span>
          </div>
        ))}
      </div>

      {total > 0 && (
        <div className="card">
          <div className="dash-title">每周节奏</div>
          <div className="week-bars">
            {weekCounts.map((n, i) => (
              <div key={i} className="week-bar">
                <span className="bar-val">{n || ''}</span>
                <div className="bar" style={{ height: `${Math.max(6, (n / maxWeek) * 54)}px` }} />
                <span>第 {i + 1} 周</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <div className="dash-title">读得最多的</div>
        {topBooks.length === 0 ? (
          <div className="muted">这个月还没有故事书记录</div>
        ) : (
          <div className="top-list">
            {topBooks.map((b, i) => (
              <div key={b.id} className="top-item">
                <span className="top-rank">{i + 1}</span>
                <span className="top-title">{b.title}</span>
                <span className="top-count">{b.count} 次</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {openDay && (
        <Sheet
          title={formatDate(openDay)}
          sub={dayEntries.length ? `${dayEntries.length} 条记录` : '这一天没有记录'}
          onClose={() => setOpenDay(null)}
          footer={<div style={{ height: 4 }} />}
        >
          {dayEntries.length === 0 ? (
            <div className="sheet-empty">
              <div>这一天没有记录。</div>
              {coupon.missed.includes(openDay) && (
                coupon.perWeek === 0 ? (
                  <div className="restore-hint">恢复券已关闭，可在设置里开启</div>
                ) : coupon.left > 0 ? (
                  <button className="restore-btn" onClick={() => openDay && restoreDay(openDay)}>
                    用恢复券补这一天
                  </button>
                ) : (
                  <div className="restore-hint">这周的恢复券已经用完了</div>
                )
              )}
            </div>
          ) : (
            <div className="day-list">
              {dayEntries.map((e) => {
                const book = e.bookId ? bookMap.get(e.bookId) : undefined;
                const poem = e.poemId ? poemMap.get(e.poemId) : undefined;
                const title = e.restored
                  ? '补回来的一天'
                  : e.type === 'story'
                    ? (book?.title ?? '故事书')
                    : e.type === 'poem'
                      ? (poem?.title ?? '古诗')
                      : `写了：${e.chars?.join(' ') ?? ''}`;
                const quote = e.note || (e.type === 'poem' ? poem?.line : '');
                return (
                  <div key={e.id} className="day-entry">
                    <div className={`day-icon ${e.type}`}>
                      {e.type === 'story' && <BookIcon size={15} color="#fff" />}
                      {e.type === 'poem' && <StarIcon size={15} color="#fff" />}
                      {e.type === 'writing' && <span>字</span>}
                    </div>
                    <div className="day-main">
                      <div className="day-title">{title}</div>
                      <div className="day-meta">
                        {formatTime(e.createdAt)} · {e.restored ? '恢复券' : e.type === 'story' ? '故事书' : e.type === 'poem' ? '古诗' : '写字'}
                      </div>
                      {quote && <div className="day-note">「{quote}」</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Sheet>
      )}
    </div>
  );
}
