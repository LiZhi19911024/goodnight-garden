import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { db, type Entry, type Wish } from '../db';
import { useCoupon, useCouponState } from '../lib/coupon';
import { formatDate } from '../lib/date';
import { StarCluster } from './doodles';
import { StickerArt } from './stickers';

const STICKER_RING = {
  story: '#E9A9B8',
  poem: '#C9A6C2',
  writing: '#E0B694',
};

function Sticker({ entry, index }: { entry?: Entry; index: number }) {
  if (!entry) return <div className="sticker sticker-empty">?</div>;
  const gold = (index + 1) % 10 === 0;
  const rot = ((entry.id ?? index) % 7) - 3;
  return (
    <div className={`sticker ${gold ? 'gold' : ''}`} style={{ borderColor: gold ? '#E8C27A' : STICKER_RING[entry.type] }}>
      <div className="sticker-art" style={{ transform: `rotate(${rot}deg)` }}>
        <StickerArt index={(entry.id ?? index) * 5} size={38} />
      </div>
    </div>
  );
}

function WishCard({ wish, flash }: { wish: Wish; flash: (m: string) => void }) {
  const earned = useLiveQuery(
    () => db.entries.where('createdAt').aboveOrEqual(wish.createdAt).count(),
    [wish.createdAt],
    0
  );
  const done = !!wish.redeemedAt;
  const full = earned >= wish.need;

  const redeem = async () => {
    if (!wish.id) return;
    await db.wishes.update(wish.id, { redeemedAt: Date.now() });
    flash(`心愿达成：${wish.title}`);
  };

  return (
    <div className={`card wish ${done ? 'done' : ''}`}>
      <div className="wish-head">
        <span className="wish-title">{wish.title}</span>
        <span className="muted">{done ? '已兑换' : `${Math.min(earned, wish.need)} / ${wish.need} 枚`}</span>
      </div>
      <div className="wish-bar">
        <div style={{ width: `${Math.min(100, (earned / wish.need) * 100)}%`, background: done ? '#D6A07E' : '#E08E9E' }} />
      </div>
      <div className="wish-foot">
        {done ? (
          <span className="wish-done">已经一起去啦</span>
        ) : (
          <button className="wish-btn" disabled={!full} onClick={redeem}>
            {full ? '兑换' : `还差 ${wish.need - earned} 枚`}
          </button>
        )}
      </div>
    </div>
  );
}

export default function RewardScreen({ flash }: { flash: (msg: string) => void }) {
  const [addingWish, setAddingWish] = useState(false);
  const [wishTitle, setWishTitle] = useState('');
  const [wishNeed, setWishNeed] = useState('10');

  const [fromEnd, setFromEnd] = useState(0);
  const total = useLiveQuery(() => db.entries.count(), [], 0);
  const totalPages = Math.max(1, Math.ceil(total / 12));
  const safeFromEnd = Math.min(fromEnd, totalPages - 1);
  const pageIndex = Math.max(0, totalPages - 1 - safeFromEnd);
  const pageEntries = useLiveQuery(
    () => db.entries.orderBy('createdAt').offset(pageIndex * 12).limit(12).toArray(),
    [pageIndex],
    [] as Entry[]
  );
  const wishes = useLiveQuery(() => db.wishes.orderBy('createdAt').toArray(), [], [] as Wish[]);
  const coupon = useCouponState();
  const childName = useLiveQuery(
    async () => ((await db.settings.get('childName'))?.value as string) || '宝贝',
    [],
    '宝贝'
  );

  const slots: (Entry | undefined)[] = Array.from({ length: 12 }, (_, i) => pageEntries[i]);
  const pageFilled = pageEntries.length;
  const pageFull = pageFilled === 12;

  const onUseCoupon = async () => {
    const r = await useCoupon();
    if (r.ok && r.date) flash(`${formatDate(r.date)} 补好了`);
    else flash(r.reason ?? '暂时不能补');
  };

  const addWish = async () => {
    const t = wishTitle.trim();
    const n = Math.max(1, Number(wishNeed) || 10);
    if (!t) return;
    await db.wishes.add({ title: t, need: n, createdAt: Date.now() });
    setWishTitle('');
    setWishNeed('10');
    setAddingWish(false);
    flash('心愿记下了');
  };

  return (
    <div className="reward">
      <header className="reward-head">
        <div>
          <div className="reward-eyebrow">{childName}的收藏</div>
          <h1 className="reward-title">集满贴纸，换一个心愿</h1>
        </div>
        <StarCluster size={66} />
      </header>

      <div className="card sticker-card">
        <div className="album-top">
          <div>
            <div className="album-title">贴纸册</div>
            <div className="album-sub">
              第 {pageIndex + 1} 本 · {pageFilled} / 12
              {pageFull && <span className="album-full">集满啦</span>}
            </div>
          </div>
          <div className="album-nav">
            <button
              className="album-btn"
              disabled={safeFromEnd >= totalPages - 1}
              onClick={() => setFromEnd(safeFromEnd + 1)}
              aria-label="上一本"
            >‹</button>
            <button
              className="album-btn"
              disabled={safeFromEnd === 0}
              onClick={() => setFromEnd(Math.max(0, safeFromEnd - 1))}
              aria-label="下一本"
            >›</button>
          </div>
        </div>
        <div className="sticker-grid">
          {slots.map((e, i) => <Sticker key={i} entry={e} index={pageIndex * 12 + i} />)}
        </div>
        <div className="sticker-legend">
          {([['故事书', '#C4667E'], ['古诗', '#8C6280'], ['写字', '#9A6048']] as const).map(([l, fg]) => (
            <div key={l}><i style={{ background: fg }} />{l}</div>
          ))}
          <div className="album-total">共 {total} 枚</div>
        </div>
      </div>

      <div className="coupon">
        <div className="coupon-badge">补</div>
        <div className="coupon-main">
          <div className="coupon-title">
            {coupon.perWeek === 0 ? '恢复券已关闭' : `恢复券 · 还剩 ${coupon.left} 张`}
          </div>
          <div className="coupon-sub">断了也没关系，补上一朵就好</div>
        </div>
        <button className="coupon-btn" onClick={onUseCoupon} disabled={coupon.left <= 0}>用一张</button>
      </div>

      <div className="section-head"><span>心愿</span><span>从定下那天开始算</span></div>

      <div className="wish-list">
        {wishes.map((w) => <WishCard key={w.id} wish={w} flash={flash} />)}

        {addingWish ? (
          <div className="card wish">
            <div className="add-form">
              <input autoFocus className="text-input" placeholder="想要什么？" value={wishTitle} onChange={(e) => setWishTitle(e.target.value)} />
              <input className="text-input need-input" type="number" min={1} value={wishNeed} onChange={(e) => setWishNeed(e.target.value)} />
              <span className="muted">枚贴纸</span>
              <button className="small-btn" onClick={addWish}>添加</button>
            </div>
          </div>
        ) : (
          <button className="wish-add" onClick={() => setAddingWish(true)}>＋ 和娃定一个心愿</button>
        )}
      </div>
    </div>
  );
}
