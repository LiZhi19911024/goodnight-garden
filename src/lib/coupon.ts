import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { keyOf, mondayKey, parseKey, todayKey } from './date';

export interface CouponState {
  left: number;
  missed: string[];
  perWeek: number;
}

export async function getCouponState(): Promise<CouponState> {
  const monday = mondayKey();
  const rows = await db.entries.where('date').aboveOrEqual(monday).toArray();
  const used = rows.filter((r) => r.restored).length;
  const perWeekRow = await db.settings.get('couponsPerWeek');
  const perWeek = typeof perWeekRow?.value === 'number' ? (perWeekRow.value as number) : 1;

  const have = new Set(rows.map((r) => r.date));
  const missed: string[] = [];
  const cur = parseKey(monday);
  const today = parseKey(todayKey());
  while (cur < today) {
    const k = keyOf(cur);
    if (!have.has(k)) missed.push(k);
    cur.setDate(cur.getDate() + 1);
  }

  return { left: Math.max(0, perWeek - used), missed, perWeek };
}

export function useCouponState() {
  return useLiveQuery(getCouponState, [], { left: 1, missed: [], perWeek: 1 } as CouponState);
}

export async function useCoupon(date?: string): Promise<{ ok: boolean; date?: string; reason?: string }> {
  const st = await getCouponState();
  if (st.perWeek === 0) return { ok: false, reason: '恢复券已关闭，可以在设置里开启' };
  if (st.left <= 0) return { ok: false, reason: '这周的恢复券用完了' };
  if (date && !st.missed.includes(date)) return { ok: false, reason: '这一天不在可补范围内' };
  if (!date && !st.missed.length) return { ok: false, reason: '这周还没漏掉的日子' };

  const target = date ?? st.missed[st.missed.length - 1];
  await db.entries.add({
    date: target,
    type: 'story',
    restored: true,
    createdAt: Date.now(),
  });
  return { ok: true, date: target };
}
