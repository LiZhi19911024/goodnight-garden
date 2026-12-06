import type { Tab } from '../ui-types';
import { TabIcon } from './icons';

const ITEMS: { id: Tab; label: string }[] = [
  { id: 'record', label: '记录' },
  { id: 'review', label: '回顾' },
  { id: 'reward', label: '奖励' },
  { id: 'garden', label: '花园' },
];

export default function TabBar({ active, onChange }: { active: Tab; onChange: (t: Tab) => void }) {
  const dark = active === 'garden';
  return (
    <nav className={`tabbar ${dark ? 'dark' : ''}`}>
      {ITEMS.map((it) => {
        const on = active === it.id;
        return (
          <button key={it.id} className={`tab ${on ? 'on' : ''}`} onClick={() => onChange(it.id)}>
            <TabIcon id={it.id} color={on ? (dark ? '#FFD98A' : '#C4667E') : dark ? 'rgba(255,240,214,0.38)' : '#B79AA4'} active={on} />
            <span>{it.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
