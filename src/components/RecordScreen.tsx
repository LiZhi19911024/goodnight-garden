import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo, useState } from 'react';
import { db, type Entry } from '../db';
import { useCoupon, useCouponState } from '../lib/coupon';
import { computeStreak, formatDate, formatTime, todayKey } from '../lib/date';
import MemoryCard from './MemoryCard';
import { BookStack, MoonOwl, PencilPaper, PoemScroll, Scribble } from './doodles';
import { StarIcon } from './icons';
import type { SheetMode } from '../ui-types';

interface Props {
  onOpenSheet: (mode: SheetMode) => void;
  onGoGarden: () => void;
  onOpenSettings: () => void;
  flash: (msg: string) => void;
}

export default function RecordScreen({ onOpenSheet, onGoGarden, onOpenSettings, flash }: Props) {
  const today = todayKey();
  const [viewing, setViewing] = useState<Entry | null>(null);

  const entries = useLiveQuery(
    () => db.entries.where('date').equals(today).sortBy('createdAt'),
    [today],
    [] as Entry[]
  );
  const dates = useLiveQuery(
    async () => (await db.entries.orderBy('date').uniqueKeys()) as string[],
    [],
    [] as string[]
  );
  const total = useLiveQuery(() => db.entries.count(), [], 0);
  const books = useLiveQuery(() => db.books.toArray(), [], []);
  const poems = useLiveQuery(() => db.poems.toArray(), [], []);
  const storyEntries = useLiveQuery(() => db.entries.where('type').equals('story').toArray(), [], [] as Entry[]);
  const poemEntries = useLiveQuery(() => db.entries.where('type').equals('poem').toArray(), [], [] as Entry[]);
  const coupon = useCouponState();

  const nth = useMemo(() => {
    const m = new Map<number, number>();
    const group = (list: Entry[], keyOf: (e: Entry) => number | undefined) => {
      const by = new Map<number, Entry[]>();
      list.forEach((e) => {
        const k = keyOf(e);
        if (k != null) {
          const arr = by.get(k) ?? [];
          arr.push(e);
          by.set(k, arr);
        }
      });
      by.forEach((arr) => {
        arr.sort((a, b) => a.createdAt - b.createdAt);
        arr.forEach((e, i) => m.set(e.id!, i + 1));
      });
    };
    group(storyEntries, (e) => e.bookId);
    group(poemEntries, (e) => e.poemId);
    return m;
  }, [storyEntries, poemEntries]);

  const bookMap = useMemo(() => new Map(books.map((b) => [b.id!, b])), [books]);
  const poemMap = useMemo(() => new Map(poems.map((p) => [p.id!, p])), [poems]);
  const streak = computeStreak(dates);

  const onUseCoupon = async () => {
    const r = await useCoupon();
    if (r.ok && r.date) flash(`${formatDate(r.date)} 补好了`);
    else flash(r.reason ?? '暂时不能补');
  };

  return (
    <div className="record">
      <header className="record-head">
        <div className="record-head-text">
          <div className="record-topline">
            <span className="record-date">{formatDate(today)} · 晚上</span>
            <button className="parent-chip" onClick={onOpenSettings}>家长</button>
          </div>
          <h1 className="record-title">今晚读点什么？</h1>
        </div>
        <MoonOwl size={88} className="record-doodle" />
      </header>

      <div className="stats">
        <div className="stat"><b>{streak}</b><span>连续晚</span></div>
        <div className="stat"><b>{dates.length}</b><span>累计晚</span></div>
        <div className="stat"><b>{total}</b><span>共读次</span></div>
      </div>

      <div className="actions">
        <button className="action action-story" onClick={() => onOpenSheet('books')}>
          <BookStack size={48} />
          <span>故事书</span>
        </button>
        <button className="action action-poem" onClick={() => onOpenSheet('poems')}>
          <PoemScroll size={48} />
          <span>背古诗</span>
        </button>
        <button className="action action-write" onClick={() => onOpenSheet('writing')}>
          <PencilPaper size={48} />
          <span>练写字</span>
        </button>
      </div>

      <div className="section-head">
        <span className="section-title">今晚已经记下<Scribble width={78} color="#E08A9C" /></span>
        <span>{entries.length} 条</span>
      </div>

      {entries.length === 0 && (
        <div className="empty-today">还没有记录，点上面的按钮开始吧</div>
      )}

      {entries.map((entry) => {
        const book = entry.bookId ? bookMap.get(entry.bookId) : undefined;
        const poem = entry.poemId ? poemMap.get(entry.poemId) : undefined;
        return (
          <button key={entry.id} className="row" onClick={() => setViewing(entry)}>
            {entry.type === 'story' ? (
              <div
                className="row-cover"
                style={{
                  background: entry.restored
                    ? 'linear-gradient(150deg,#F0D5DE,#C99AAA)'
                    : `linear-gradient(150deg,${book?.c1 ?? '#F2A0B0'},${book?.c2 ?? '#D96A84'})`,
                }}
              >
                {entry.restored ? '补' : (book?.title ?? '书').slice(0, 4)}
              </div>
            ) : entry.type === 'poem' ? (
              <div className="row-cover row-cover-poem"><StarIcon size={17} color="#8C6280" /></div>
            ) : entry.photo ? (
              <img className="row-cover row-cover-photo" src={entry.photo} alt="" />
            ) : (
              <div className="row-cover row-cover-write">字</div>
            )}
            <div className="row-main">
              <div className="row-title">
                {entry.restored
                  ? '补回的一天'
                  : entry.type === 'story'
                    ? (book?.title ?? '故事书')
                    : entry.type === 'poem'
                      ? (poem?.title ?? '古诗')
                      : `写了：${entry.chars?.join(' ') ?? ''}`}
              </div>
              <div className="row-meta">
                {entry.restored
                  ? '用恢复券'
                  : entry.type === 'story'
                    ? `第 ${nth.get(entry.id!) ?? 1} 次读`
                    : entry.type === 'poem'
                      ? `第 ${nth.get(entry.id!) ?? 1} 次背`
                      : '写字'}
                {' · '}
                {formatTime(entry.createdAt)}
              </div>
            </div>
            <span className="row-arrow">›</span>
          </button>
        );
      })}

      <div className="coupon">
        <div className="coupon-badge">补</div>
        <div className="coupon-main">
          <div className="coupon-title">
            {coupon.perWeek === 0 ? '恢复券已关闭' : `本周恢复券 · 还剩 ${coupon.left} 张`}
          </div>
          <div className="coupon-sub">哪天没读，用它可以补回一朵花</div>
        </div>
        <button className="coupon-btn" onClick={onUseCoupon} disabled={coupon.left <= 0}>用一张</button>
      </div>

      <button className="garden-link" onClick={onGoGarden}>
        <div className="garden-link-icon">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#FFE2EC" strokeWidth="1.5" strokeLinecap="round">
            <circle cx="12" cy="9" r="2" />
            <path d="M12 7V4.8M13.9 8.1l1.6-1.6M14.3 9.2l2.2-.6M13.9 10.3l1.6 1.6M12 11.4v1.4M10.1 10.3l-1.6 1.6M9.7 9.2l-2.2-.6M10.1 8.1L8.5 6.5" />
            <path d="M12 12.8c0 3.4-1.7 5.2-3.3 7.2M12 12.8c0 3.4 1.7 5.2 3.3 7.2" />
          </svg>
        </div>
        <div className="garden-link-main">
          <div className="garden-link-title">
            {entries.length > 0 ? `今晚种下了 ${entries.length} 样东西` : '花园还在等你'}
          </div>
          <div className="garden-link-sub">
            {entries.length > 0 ? '去花园看看它们长出来了吗' : '今天读的书，会在那里开花'}
          </div>
        </div>
        <span className="garden-link-arrow">›</span>
      </button>

      {viewing && <MemoryCard entry={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
}
