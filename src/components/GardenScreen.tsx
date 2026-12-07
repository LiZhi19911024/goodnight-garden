import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useMemo, useRef, useState } from 'react';
import { db, type Entry } from '../db';
import MemoryCard from './MemoryCard';

/* ------------------------------ 场景布局 ------------------------------ */

const W = 1179;
const H = 694;

const STARS: [number, number][] = [
  [62, 60], [128, 36], [196, 84], [252, 30], [318, 62], [388, 44], [452, 96], [520, 38], [588, 72], [652, 28],
  [716, 88], [786, 46], [852, 76], [918, 34], [984, 92], [1052, 52], [1116, 82],
  [40, 148], [104, 176], [168, 130], [232, 160], [296, 128], [360, 168], [424, 140], [488, 178], [552, 132],
  [616, 168], [680, 136], [744, 176], [808, 142], [872, 180], [936, 138], [1000, 174], [1064, 140], [1128, 178],
  [72, 236], [136, 264], [200, 226], [264, 268], [328, 238], [392, 272], [456, 232], [520, 270], [584, 240],
  [648, 276], [712, 234], [776, 272], [840, 242], [904, 278], [968, 240], [1032, 274], [1096, 244], [1160, 280],
  [46, 322], [110, 350], [174, 316], [238, 352], [302, 324], [366, 356], [430, 320], [494, 354], [558, 326],
  [622, 358], [686, 322], [750, 354], [814, 328], [878, 360], [942, 324], [1006, 356], [1070, 330], [1134, 362],
];

const SEED = [7, 11, 23, 31, 41, 53];

/* 花田槽位：三排，避开池塘和房子 */
const FLOWER_SLOTS: [number, number][] = (() => {
  const out: [number, number][] = [];
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 20; i++) {
      const x = 72 + i * 55 + r * 9;
      const y = 600 + r * 31;
      if (Math.hypot(x - 720, y - 600) < 92) continue;
      if (Math.hypot(x - 1015, y - 548) < 76) continue;
      out.push([x, y]);
    }
  }
  return out;
})();

const STAR_SLOTS: [number, number][] = [
  [190, 116], [430, 76], [640, 156], [840, 96], [1000, 176], [1120, 118], [310, 238], [530, 268],
  [730, 212], [920, 288], [1090, 246], [250, 336], [470, 346], [670, 318], [880, 348], [1060, 332],
];

const LEAF_SLOTS: [number, number][] = [
  [190, 646], [268, 670], [346, 652], [436, 678], [526, 654], [604, 682],
  [866, 652], [944, 676], [1024, 636], [1104, 664], [148, 684], [480, 690],
];

const COLOR_BY_KIND: string[][] = [
  ['#FF8FA8', '#FFB3C8', '#F26D8C'],
  ['#FFF1A8', '#FFD166', '#FFB3E6'],
  ['#FF6B8A', '#D94F70', '#FF8FA8'],
  ['#FFC857', '#FFD97A', '#FF9E3D'],
  ['#C79BFF', '#9B7BFF', '#E0C8FF'],
  ['#B5A6FF', '#9B8CFF', '#D6CCFF'],
];

const CLUSTER_OFFSETS: [number, number][] = [
  [0, 0], [-9, 3], [9, 3], [-14, 7], [14, 7], [-5, -4], [6, -4], [-17, 10], [17, 10],
];

function perSlotFor(total: number, slots: number, maxPerSlot: number) {
  return Math.min(maxPerSlot, Math.max(1, Math.ceil(total / slots)));
}

function slotSlice<T>(list: T[], slot: number, perSlot: number) {
  return list.slice(slot * perSlot, (slot + 1) * perSlot);
}

/* ------------------------------ 基础图形 ------------------------------ */

function Spark({ x, y, s, fill, delay = 0, dur = 3.4 }: { x: number; y: number; s: number; fill: string; delay?: number; dur?: number }) {
  const d = `M${x} ${y - s} L${x + s * 0.26} ${y - s * 0.26} L${x + s} ${y} L${x + s * 0.26} ${y + s * 0.26} L${x} ${y + s} L${x - s * 0.26} ${y + s * 0.26} L${x - s} ${y} L${x - s * 0.26} ${y - s * 0.26} Z`;
  return <path d={d} fill={fill} style={{ animation: `twinkle ${dur}s ease-in-out ${delay}s infinite` }} />;
}

/* 六种花：郁金香 / 雏菊 / 玫瑰 / 向日葵 / 铃兰 / 薰衣草 */
function Flower({ kind, x, y, color, s = 1 }: { kind: number; x: number; y: number; color: string; s?: number }) {
  const k = ((kind % 6) + 6) % 6;
  const stem = (
    <path
      d={`M0 0 C -1 -${7 * s} 1 -${12 * s} 0 -${17 * s}`}
      stroke="#3E6B4A"
      strokeWidth={1.7 * s}
      fill="none"
      strokeLinecap="round"
    />
  );

  if (k === 0) {
    return (
      <g transform={`translate(${x} ${y})`}>
        {stem}
        <path
          d={`M0 ${-17 * s} C ${-8 * s} ${-20 * s} ${-9 * s} ${-31 * s} ${-4.5 * s} ${-38 * s} C ${-2 * s} ${-32 * s} ${-1 * s} ${-32 * s} 0 ${-30 * s} C ${1 * s} ${-32 * s} ${2 * s} ${-32 * s} ${4.5 * s} ${-38 * s} C ${9 * s} ${-31 * s} ${8 * s} ${-20 * s} 0 ${-17 * s} Z`}
          fill={color}
          stroke="rgba(0,0,0,0.15)"
          strokeWidth="0.8"
        />
        <path d={`M${-2.8 * s} ${-28 * s} L 0 ${-21 * s} L ${2.8 * s} ${-28 * s}`} stroke="rgba(255,255,255,0.45)" strokeWidth={1.3 * s} fill="none" />
      </g>
    );
  }

  if (k === 1) {
    return (
      <g transform={`translate(${x} ${y})`}>
        {stem}
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI * 2) / 8;
          return (
            <ellipse
              key={i}
              cx={Math.cos(a) * 5.4 * s}
              cy={-22 * s + Math.sin(a) * 5.4 * s}
              rx={4 * s}
              ry={2.5 * s}
              transform={`rotate(${(i * 45)} ${Math.cos(a) * 5.4 * s} ${-22 * s + Math.sin(a) * 5.4 * s})`}
              fill={color}
              opacity="0.95"
            />
          );
        })}
        <circle cx="0" cy={-22 * s} r={3 * s} fill="#FFD166" />
      </g>
    );
  }

  if (k === 2) {
    return (
      <g transform={`translate(${x} ${y})`}>
        {stem}
        <circle cx="0" cy={-23 * s} r={8 * s} fill={color} />
        <path
          d={`M ${-5.2 * s} ${-23 * s} a ${5.2 * s} ${5.2 * s} 0 1 1 5.2 ${5.2 * s} a ${3.4 * s} ${3.4 * s} 0 1 0 3.4 ${-3.4 * s}`}
          stroke="rgba(255,255,255,0.5)"
          strokeWidth={1.4 * s}
          fill="none"
          strokeLinecap="round"
        />
        <circle cx={-2.8 * s} cy={-27 * s} r={1.4 * s} fill="rgba(255,255,255,0.5)" />
      </g>
    );
  }

  if (k === 3) {
    return (
      <g transform={`translate(${x} ${y})`}>
        {stem}
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i * Math.PI * 2) / 10;
          const px = Math.cos(a) * 7.2 * s;
          const py = -24 * s + Math.sin(a) * 7.2 * s;
          return (
            <ellipse
              key={i}
              cx={px}
              cy={py}
              rx={4 * s}
              ry={2 * s}
              transform={`rotate(${(i * 36)} ${px} ${py})`}
              fill={color}
            />
          );
        })}
        <circle cx="0" cy={-24 * s} r={4.6 * s} fill="#8A5A3B" />
        <circle cx="0" cy={-24 * s} r={2.6 * s} fill="#B57A50" />
      </g>
    );
  }

  if (k === 4) {
    return (
      <g transform={`translate(${x} ${y})`}>
        <path
          d={`M0 0 C -2 -${10 * s} 3 -${19 * s} 2 -${27 * s}`}
          stroke="#3E6B4A"
          strokeWidth={1.5 * s}
          fill="none"
          strokeLinecap="round"
        />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${(3 - i * 3) * s} ${(-27 + i * 6) * s})`}>
            <path d={`M0 0 C -4.5 ${2.4 * s} -4.5 ${8 * s} 0 ${8 * s} C ${4.5 * s} ${8 * s} ${4.5 * s} ${2.4 * s} 0 0 Z`} fill={color} />
            <circle cx="0" cy={8 * s} r={1.6 * s} fill="#FFE0A3" />
          </g>
        ))}
      </g>
    );
  }

  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 0 C -1 -${6 * s} 1 -${11 * s} 0 -${15 * s}`} stroke="#3E6B4A" strokeWidth={1.4 * s} fill="none" strokeLinecap="round" />
      <path d={`M0 ${-15 * s} L 0 ${-34 * s}`} stroke="#3E6B4A" strokeWidth={1.2 * s} />
      {Array.from({ length: 7 }, (_, i) => {
        const cy = (-17 - i * 2.6) * s;
        const rr = (2.1 - i * 0.12) * s;
        return (
          <g key={i}>
            <circle cx={-2 * s} cy={cy} r={rr} fill={color} opacity="0.95" />
            <circle cx={2 * s} cy={cy} r={rr} fill={color} opacity="0.85" />
            <circle cx="0" cy={cy - 1 * s} r={rr * 0.8} fill="#FFF1A8" opacity="0.9" />
          </g>
        );
      })}
    </g>
  );
}

function Leaf({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0 C -3 -8 1 -16 6 -19" stroke="#3E5C46" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <path d={`M${2 * s} ${-8 * s} c -5 -3 -7 -8 -3 -11 c 5 1 7 5 3 11 z`} fill="#5F8A5C" />
      <path d={`M${-1 * s} ${-13 * s} c 4 -4 9 -3 9 1 c -4 4 -8 4 -9 -1 z`} fill="#7FA975" />
    </g>
  );
}

function Tree({ x, base, s = 1, gold = false }: { x: number; base: number; s?: number; gold?: boolean }) {
  return (
    <g>
      {gold && <circle cx={x} cy={base - 46 * s} r={34 * s} fill="url(#warmGlow)" opacity="0.35" />}
      <rect x={x - 3 * s} y={base - 28 * s} width={6 * s} height={30 * s} rx={2} fill="#3A2F3C" />
      <circle cx={x} cy={base - 46 * s} r={21 * s} fill="#20403B" />
      <circle cx={x - 15 * s} cy={base - 34 * s} r={15 * s} fill="#1B3532" />
      <circle cx={x + 15 * s} cy={base - 36 * s} r={14 * s} fill="#25473F" />
      <circle cx={x + 2 * s} cy={base - 58 * s} r={12 * s} fill="#2B5049" />
      {gold && (
        <>
          <circle cx={x - 10 * s} cy={base - 40 * s} r="2" fill="#FFD98A" />
          <circle cx={x + 9 * s} cy={base - 52 * s} r="2" fill="#FFD98A" />
          <circle cx={x + 16 * s} cy={base - 32 * s} r="2" fill="#FFD98A" />
        </>
      )}
    </g>
  );
}

/* ------------------------------ 小动物 ------------------------------ */

function Rabbit({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g style={{ animation: 'hop 4.2s ease-in-out infinite' }}>
        <ellipse cx="0" cy="0" rx="9" ry="2.6" fill="#0D1A14" opacity="0.5" />
        <ellipse cx="-6" cy="-9" rx="3.2" ry="7" transform="rotate(-12 -6 -9)" fill="#F4EDE6" />
        <ellipse cx="-5.4" cy="-9" rx="1.3" ry="4.4" transform="rotate(-12 -6 -9)" fill="#F2C4CE" />
        <ellipse cx="6" cy="-10" rx="3.2" ry="7" transform="rotate(10 6 -10)" fill="#F4EDE6" />
        <ellipse cx="5.4" cy="-10" rx="1.3" ry="4.4" transform="rotate(10 6 -10)" fill="#F2C4CE" />
        <ellipse cx="0" cy="-7" rx="7.4" ry="8" fill="#F4EDE6" />
        <circle cx="-2.6" cy="-9" r="1" fill="#2A211C" />
        <circle cx="2.6" cy="-9" r="1" fill="#2A211C" />
        <path d="M-1 -6 q1 1 2 0" stroke="#B06A7E" strokeWidth="0.9" fill="none" />
      </g>
    </g>
  );
}

function Cat({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="12" ry="3" fill="#0D1A14" opacity="0.5" />
      <ellipse cx="0" cy="-8" rx="9" ry="7" fill="#D9A774" />
      <path d="M9 -10 q8 -3 6 6" stroke="#D9A774" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <circle cx="0" cy="-15" r="6.4" fill="#E3B08A" />
      <path d="M-6 -19 l-1 -5 l4 2 z" fill="#E3B08A" />
      <path d="M6 -19 l1 -5 l-4 2 z" fill="#E3B08A" />
      <circle cx="-2.2" cy="-16" r="1" fill="#2A211C" />
      <circle cx="2.2" cy="-16" r="1" fill="#2A211C" />
      <path d="M0 -13.4 q.8 .8 1.6 0" stroke="#B06A7E" strokeWidth="0.9" fill="none" />
    </g>
  );
}

function Fawn({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="14" ry="3" fill="#0D1A14" opacity="0.45" />
      {[-8, -3, 4, 9].map((dx) => (
        <rect key={dx} x={dx} y="-11" width="2.2" height="11" rx="1" fill="#8A6248" />
      ))}
      <ellipse cx="0" cy="-16" rx="12" ry="6.4" fill="#A87454" />
      <path d="M10 -20 q6 -2 5 4" stroke="#A87454" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="14" cy="-22" r="4.4" fill="#B07E5C" />
      <path d="M12 -26 l-2 -4 l3 1 z" fill="#B07E5C" />
      <path d="M16 -26 l2 -4 l-3 1 z" fill="#B07E5C" />
      <circle cx="15.4" cy="-22.6" r=".9" fill="#2A211C" />
      <circle cx="-3" cy="-22" r="1" fill="#E8D2B8" opacity="0.8" />
      <circle cx="2" cy="-23" r="1" fill="#E8D2B8" opacity="0.8" />
    </g>
  );
}

function Frog({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g style={{ animation: 'hop 5s ease-in-out infinite' }}>
        <ellipse cx="0" cy="0" rx="8" ry="2.4" fill="#0D1A14" opacity="0.5" />
        <ellipse cx="0" cy="-5" rx="7" ry="5.4" fill="#6FA35F" />
        <circle cx="-3.2" cy="-10" r="3" fill="#7FB56E" />
        <circle cx="3.2" cy="-10" r="3" fill="#7FB56E" />
        <circle cx="-3.2" cy="-10.4" r="1.3" fill="#2A211C" />
        <circle cx="3.2" cy="-10.4" r="1.3" fill="#2A211C" />
        <path d="M-2 -5.4 q2 1.6 4 0" stroke="#3E5C46" strokeWidth="0.9" fill="none" />
      </g>
    </g>
  );
}

function Snail({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="9" ry="2.2" fill="#0D1A14" opacity="0.45" />
      <path d="M-8 0 q2 -4 6 -3 q5 1 5 -2" stroke="#C9B08A" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <circle cx="-1" cy="-5.4" r="5.4" fill="#B98A6A" />
      <path d="M-1 -5.4 a3.2 3.2 0 1 0 2.4 3" stroke="#E8C9A8" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      <circle cx="-8.6" cy="-4.4" r="1.1" fill="#2A211C" />
      <path d="M-9.4 -5.4 l-1 -2.4 M-7.8 -5.4 l1 -2.4" stroke="#2A211C" strokeWidth="0.8" strokeLinecap="round" />
    </g>
  );
}

function Bird({ x, y, s = 1, delay = 0 }: { x: number; y: number; s?: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g style={{ animation: `floaty 7s ease-in-out ${delay}s infinite` }}>
        <path d="M-8 0 q4 -4 8 0 q4 -4 8 0" stroke="#C79BFF" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity="0.8" />
      </g>
    </g>
  );
}

function Mushroom({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-1.6" y="-6" width="3.2" height="6" rx="1.2" fill="#E8D2B8" />
      <path d="M-6 -6 a6 5 0 0 1 12 0 z" fill="#D96A84" />
      <circle cx="-2.6" cy="-7.6" r="1.1" fill="#FFF1E8" />
      <circle cx="2.2" cy="-8.2" r=".9" fill="#FFF1E8" />
    </g>
  );
}

function Stone({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-7 0 C -8 -4 -4 -6 0 -6 C 5 -6 8 -4 7 0 Z" fill="#5A6170" />
      <path d="M-4 -4.4 C -3 -5.4 1 -5.6 3 -4.6" stroke="#7A8494" strokeWidth="1" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Butterfly({ x, y, delay = 0 }: { x: number; y: number; delay?: number }) {
  return (
    <g style={{ animation: `floaty 6s ease-in-out ${delay}s infinite` }}>
      <path d={`M${x} ${y} c -8 -8 -15 -2 -9 6 c -5 8 6 10 9 2`} fill="#F2A0B4" opacity="0.9" />
      <path d={`M${x} ${y} c 8 -8 15 -2 9 6 c 5 8 -6 10 -9 2`} fill="#D9A0BE" opacity="0.9" />
      <circle cx={x} cy={y} r="1.5" fill="#4A3038" />
    </g>
  );
}

/* ------------------------------ 场景装饰 ------------------------------ */

function House() {
  return (
    <g transform="translate(1015 548)">
      <circle cx="0" cy="-42" r="52" fill="url(#warmGlow)" opacity="0.42" />
      <rect x="-32" y="-40" width="64" height="42" rx="3" fill="#2C2440" />
      <path d="M-40 -38 L0 -70 L40 -38 Z" fill="#3E3055" />
      <rect x="-8" y="-22" width="19" height="17" rx="2" fill="#FFD98A" />
      <rect x="-8" y="-22" width="19" height="17" rx="2" fill="url(#windowGlow)" />
      <path d="M-8 -13.5 h19 M-0.5 -22 v17" stroke="#2C2440" strokeWidth="1.2" />
      <rect x="16" y="-18" width="9" height="20" rx="2" fill="#1E1830" />
    </g>
  );
}

function Bridge({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-22 0 q22 -12 44 0" stroke="#8A6248" strokeWidth="4" fill="none" />
      <path d="M-22 4 q22 -12 44 0" stroke="#6B4E3D" strokeWidth="3" fill="none" />
      {[-16, -6, 4, 14].map((dx) => (
        <path key={dx} d={`M${dx} ${-2} v-7`} stroke="#8A6248" strokeWidth="1.6" />
      ))}
      <path d="M-18 -9 q20 -10 36 0" stroke="#8A6248" strokeWidth="1.8" fill="none" />
    </g>
  );
}

function Lamp({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx="0" cy="-24" r="16" fill="url(#warmGlow)" opacity="0.55" />
      <path d="M0 0 V-22" stroke="#3A2F3C" strokeWidth="2.4" />
      <path d="M-5 -22 h10 l-2 6 h-6 z" fill="#3A2F3C" />
      <circle cx="0" cy="-24" r="3" fill="#FFD98A" />
      <circle cx="0" cy="-24" r="6.4" fill="url(#warmGlow)" opacity="0.8" />
    </g>
  );
}

function Swing({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g style={{ animation: 'swing 5.5s ease-in-out infinite', transformOrigin: '0px -38px' }}>
        <path d="M-12 0 L-6 -38 M12 0 L6 -38" stroke="#8A6248" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M-20 -38 H20" stroke="#8A6248" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M-6 -38 V-12 M6 -38 V-12" stroke="#C9B08A" strokeWidth="1.2" />
        <rect x="-9" y="-12" width="18" height="3" rx="1.5" fill="#8A6248" />
      </g>
    </g>
  );
}

/* ------------------------------ 主场景 ------------------------------ */

export default function GardenScreen() {
  const [picked, setPicked] = useState<Entry | 'owl' | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const stories = useLiveQuery(
    () => db.entries.where('type').equals('story').sortBy('createdAt'),
    [],
    [] as Entry[]
  );
  const poems = useLiveQuery(
    () => db.entries.where('type').equals('poem').sortBy('createdAt'),
    [],
    [] as Entry[]
  );
  const writingCount = useLiveQuery(() => db.entries.where('type').equals('writing').count(), [], 0);
  const recentWrites = useLiveQuery(
    () => db.entries.where('type').equals('writing').reverse().limit(36).toArray(),
    [],
    [] as Entry[]
  );
  const total = useLiveQuery(() => db.entries.count(), [], 0);
  const nights = useLiveQuery(
    async () => (await db.entries.orderBy('date').uniqueKeys()) as string[],
    [],
    [] as string[]
  );

  const writes = useMemo(() => [...recentWrites].sort((a, b) => a.createdAt - b.createdAt), [recentWrites]);

  const storyCount = stories.length;
  const poemCount = poems.length;
  const flowerPer = perSlotFor(storyCount, FLOWER_SLOTS.length, CLUSTER_OFFSETS.length);
  const starPer = perSlotFor(poemCount, STAR_SLOTS.length, 4);
  const leafPer = perSlotFor(writingCount, LEAF_SLOTS.length, 3);

  const meadowGlow = Math.min(0.34, 0.11 + Math.floor(storyCount / 40) * 0.04);
  const hasButterflies = storyCount >= 20;
  const hasGroveTree = storyCount >= 80;
  const hasFarTree = storyCount >= 160;
  const hasAnimals = storyCount >= 10;

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, []);

  return (
    <div className="garden">
      <div className="garden-scroll" ref={scrollRef}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMinYMax meet" className="garden-svg">
          <defs>
            <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0A0E2A" />
              <stop offset="38%" stopColor="#171A40" />
              <stop offset="66%" stopColor="#2A2548" />
              <stop offset="86%" stopColor="#432F4A" />
              <stop offset="100%" stopColor="#5A3A46" />
            </linearGradient>
            <linearGradient id="hillFar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#33315A" />
              <stop offset="100%" stopColor="#242444" />
            </linearGradient>
            <linearGradient id="hillMid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#26364A" />
              <stop offset="100%" stopColor="#1A2836" />
            </linearGradient>
            <linearGradient id="hillNear" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#203533" />
              <stop offset="100%" stopColor="#101F1D" />
            </linearGradient>
            <linearGradient id="pondG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2C4A66" />
              <stop offset="100%" stopColor="#16283C" />
            </linearGradient>
            <linearGradient id="pathG" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#6B6280" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#8A7A96" stopOpacity="0.32" />
            </linearGradient>
            <radialGradient id="moonGlow">
              <stop offset="0%" stopColor="#FFF1C9" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#FFF1C9" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="warmGlow">
              <stop offset="0%" stopColor="#FFD98A" stopOpacity="0.66" />
              <stop offset="100%" stopColor="#FFD98A" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="windowGlow" cx="0.5" cy="0.4">
              <stop offset="0%" stopColor="#FFE9B0" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#FFD98A" stopOpacity="0.2" />
            </radialGradient>
            <radialGradient id="vignette" gradientUnits="userSpaceOnUse" cx={W / 2} cy="380" r="760">
              <stop offset="55%" stopColor="#000" stopOpacity="0" />
              <stop offset="100%" stopColor="#000" stopOpacity="0.3" />
            </radialGradient>
          </defs>

          <rect width={W} height={H} fill="url(#skyG)" />

          {/* 月亮 */}
          <circle cx="330" cy="104" r="96" fill="url(#moonGlow)" />
          <circle cx="330" cy="104" r="27" fill="#FFF3D0" />
          <circle cx="319" cy="95" r="6.4" fill="#F0DFAE" opacity="0.5" />
          <circle cx="339" cy="113" r="4.4" fill="#F0DFAE" opacity="0.4" />
          <circle cx="340" cy="92" r="3" fill="#F0DFAE" opacity="0.3" />

          {/* 星空背景 */}
          {STARS.map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={0.7 + (i % 4) * 0.3}
              fill="#FFF3D0"
              opacity={0.3 + (i % 5) * 0.13}
              style={{ animation: `twinkle ${2.4 + (i % 5) * 0.55}s ease-in-out ${(i % 7) * 0.21}s infinite` }}
            />
          ))}

          {/* 流星 */}
          <g style={{ animation: 'shooting 11s linear 2s infinite' }}>
            <line x1="900" y1="70" x2="960" y2="104" stroke="rgba(255,240,214,0.7)" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="960" cy="104" r="1.8" fill="#FFF4DC" />
          </g>
          <g style={{ animation: 'shooting 14s linear 7s infinite' }}>
            <line x1="620" y1="40" x2="664" y2="64" stroke="rgba(255,240,214,0.55)" strokeWidth="1.3" strokeLinecap="round" />
            <circle cx="664" cy="64" r="1.5" fill="#FFF4DC" />
          </g>

          {/* 古诗星 */}
          {STAR_SLOTS.map(([x, y], i) => {
            const recs = slotSlice(poems, i, starPer);
            if (!recs.length) return null;
            return (
              <g key={`star${i}`}>
                <circle
                  cx={x}
                  cy={y}
                  r={20 + recs.length * 5}
                  fill="url(#warmGlow)"
                  style={{ animation: `glowPulse ${4 + (i % 3)}s ease-in-out ${i * 0.4}s infinite` }}
                />
                {recs.map((entry, k) => {
                  const ox = [0, -9, 9, -13, 13][k % 5];
                  const oy = [0, 6, 6, -4, -4][k % 5];
                  return (
                    <g key={entry.id} data-kind="star" onClick={() => setPicked(entry)} className="garden-hit">
                      <Spark
                        x={x + ox}
                        y={y + oy}
                        s={recs.length === 1 ? 13 : 8}
                        fill="#FFDF9B"
                        delay={i * 0.3 + k * 0.15}
                        dur={3.6 + ((i + k) % 3) * 0.4}
                      />
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* 远山与树线 */}
          <path d="M0 386 C 110 358 220 380 330 366 C 440 354 520 374 630 362 C 740 350 820 372 930 360 C 1030 350 1110 368 1179 356 L1179 694 L0 694 Z" fill="url(#hillFar)" />
          <g fill="#232344" opacity="0.9">
            <circle cx="60" cy="352" r="11" /><circle cx="76" cy="348" r="14" /><circle cx="94" cy="354" r="10" />
            <circle cx="300" cy="344" r="12" /><circle cx="318" cy="340" r="15" /><circle cx="336" cy="346" r="11" />
            <circle cx="640" cy="348" r="12" /><circle cx="658" cy="342" r="15" /><circle cx="676" cy="348" r="11" />
            <circle cx="960" cy="344" r="12" /><circle cx="978" cy="340" r="15" /><circle cx="996" cy="346" r="11" />
            <circle cx="1150" cy="350" r="13" /><circle cx="1166" cy="346" r="15" />
          </g>
          <path d="M0 452 C 120 426 240 444 360 432 C 480 420 560 440 680 430 C 800 420 880 438 1000 428 C 1080 422 1140 432 1179 426 L1179 694 L0 694 Z" fill="url(#hillMid)" />
          <path d="M0 536 C 130 512 260 528 390 514 C 520 502 600 522 730 512 C 850 504 930 520 1060 510 C 1120 506 1150 510 1179 508 L1179 694 L0 694 Z" fill="url(#hillNear)" />

          {/* 池塘与木桥 */}
          <ellipse cx="720" cy="600" rx="80" ry="25" fill="url(#pondG)" />
          <ellipse cx="720" cy="596" rx="60" ry="14" fill="#3A5C80" opacity="0.3" />
          {[[688, 594], [730, 602], [756, 590], [706, 606]].map(([px, py], i) => (
            <path key={i} d={`M${px} ${py} q5 -2 10 0`} stroke="#C9E0F2" strokeWidth="1.1" fill="none" opacity="0.5" strokeLinecap="round" style={{ animation: `glowPulse ${5 + i}s ease-in-out ${i * 0.7}s infinite` }} />
          ))}
          <Bridge x={790} y={590} />

          {/* 小路 */}
          <path d="M120 694 C 260 664 380 672 520 652 C 660 632 760 616 860 596 C 940 580 990 560 1020 552" stroke="url(#pathG)" strokeWidth="26" fill="none" strokeLinecap="round" />
          <path d="M120 694 C 260 664 380 672 520 652 C 660 632 760 616 860 596 C 940 580 990 560 1020 552" stroke="#B6A6BC" strokeWidth="2.4" fill="none" opacity="0.18" strokeDasharray="5 14" strokeLinecap="round" />

          {/* 房子与灯 */}
          <House />
          <Lamp x={936} y={574} />
          <Swing x={1096} y={566} s={1.15} />

          {/* 树 */}
          <Tree x={130} base={548} s={1.7} gold={total >= 100} />
          <Tree x={430} base={520} s={0.95} />
          <Tree x={1136} base={576} s={1.45} />
          {hasGroveTree && <Tree x={760} base={516} s={0.55} />}
          {hasFarTree && <Tree x={560} base={500} s={0.42} />}

          {/* 固定的花田底光 */}
          <ellipse cx="600" cy="630" rx="540" ry="60" fill="url(#warmGlow)" opacity={meadowGlow} />

          {/* 装饰：蘑菇、石头、草丛 */}
          <Mushroom x={176} y={656} s={1.1} />
          <Mushroom x={196} y={662} s={0.8} />
          <Mushroom x={880} y={672} s={0.95} />
          <Stone x={566} y={672} s={1.2} />
          <Stone x={948} y={652} s={0.9} />
          <Stone x={352} y={620} s={0.7} />
          {[[120, 618], [244, 638], [308, 690], [500, 640], [600, 620], [770, 660], [990, 620], [1108, 690], [40, 672]].map(([gx, gy], i) => (
            <path key={i} d={`M${gx} ${gy} c -1 -7 -4 -10 -2 -16 M${gx} ${gy} c 1 -8 4 -11 2 -17 M${gx} ${gy} c 3 -5 6 -7 7 -12`} stroke="#24413A" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          ))}

          {/* 小动物 */}
          {hasAnimals && <Fawn x={300} y={646} s={1.25} />}
          <Rabbit x={470} y={656} s={1.15} />
          <Cat x={1086} y={646} s={1.08} />
          <Frog x={786} y={652} s={1} />
          <Snail x={632} y={684} s={1.05} />
          <Bird x={470} y={470} s={1} delay={0.4} />
          <Bird x={760} y={440} s={0.8} delay={2.2} />
          {hasButterflies && <Butterfly x={540} y={600} delay={0.6} />}
          {hasButterflies && <Butterfly x={820} y={620} delay={2.4} />}
          {hasButterflies && <Butterfly x={260} y={586} delay={4.1} />}

          {/* 萤火虫 */}
          {[
            { x: 220, y: 586 }, { x: 330, y: 566 }, { x: 430, y: 600 }, { x: 540, y: 572 },
            { x: 640, y: 606 }, { x: 740, y: 574 }, { x: 840, y: 610 }, { x: 940, y: 580 },
            { x: 1040, y: 612 }, { x: 1120, y: 584 }, { x: 120, y: 604 }, { x: 980, y: 540 },
            { x: 60, y: 648 }, { x: 280, y: 600 }, { x: 390, y: 644 }, { x: 600, y: 582 },
            { x: 700, y: 634 }, { x: 900, y: 622 }, { x: 1000, y: 592 }, { x: 1160, y: 622 },
          ].map((f, i) => (
            <g key={i} style={{ animation: `floaty ${5 + (i % 3)}s ease-in-out ${(i % 7) * 0.6}s infinite` }}>
              <circle cx={f.x} cy={f.y} r="9" fill="url(#warmGlow)" opacity="0.6" />
              <circle cx={f.x} cy={f.y} r="1.8" fill="#FFE9A8" />
            </g>
          ))}

          {/* 写字叶片 */}
          {LEAF_SLOTS.map(([x, y], i) => {
            const recs = slotSlice(writes, i, leafPer);
            if (!recs.length) return null;
            return (
              <g key={`leaf${i}`}>
                {recs.map((entry, k) => (
                  <g key={entry.id} data-kind="leaf" onClick={() => setPicked(entry)} className="garden-hit">
                    <Leaf x={x + (k - 1) * 9} y={y + (k % 2) * 4} s={1 + (i % 2) * 0.25} />
                  </g>
                ))}
              </g>
            );
          })}

          {/* 故事书花朵 */}
          {FLOWER_SLOTS.map(([x, y], i) => {
            const recs = slotSlice(stories, i, flowerPer);
            if (!recs.length) {
              return (
                <g key={`bud${i}`} opacity="0.55">
                  <path d={`M${x - 6} ${y + 2} q3 -6 6 -8 q3 2 6 8`} fill="#2A4234" />
                  <path d={`M${x} ${y - 2} q1 -5 0 -8`} stroke="#37523F" strokeWidth="1.4" fill="none" strokeLinecap="round" />
                  <circle cx={x} cy={y - 11} r="2.1" fill="#3E5C46" />
                </g>
              );
            }
            return (
              <g key={`flower${i}`}>
                <circle cx={x} cy={y - 18} r={14 + recs.length * 3.6} fill="url(#warmGlow)" opacity={0.26 + recs.length * 0.055} />
                {recs.map((entry, k) => {
                  const [ox, oy] = CLUSTER_OFFSETS[k % CLUSTER_OFFSETS.length];
                  const kind = (i * 3 + k * 2 + SEED[i % SEED.length]) % 6;
                  const palette = COLOR_BY_KIND[kind];
                  const color = palette[(i + k) % palette.length];
                  return (
                    <g key={entry.id} data-kind="flower" onClick={() => setPicked(entry)} className="garden-hit">
                      <Flower kind={kind} x={x + ox} y={y + oy} color={color} s={recs.length === 1 ? 1.52 : 1.1} />
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* 猫头鹰 */}
          <g data-kind="owl" onClick={() => setPicked('owl')} className="garden-hit" transform="translate(0 0)">
            <circle cx="52" cy="616" r="26" fill="url(#warmGlow)" opacity="0.24" />
            <ellipse cx="52" cy="632" rx="19" ry="6" fill="#0C171C" />
            <ellipse cx="52" cy="614" rx="14" ry="16" fill="#6B4E3D" />
            <ellipse cx="52" cy="620" rx="8.5" ry="10.5" fill="#C7A88A" />
            <path d="M41 603 l-3.5 -7 l7 2.5 z" fill="#6B4E3D" />
            <path d="M63 603 l3.5 -7 l-7 2.5 z" fill="#6B4E3D" />
            <circle cx="47" cy="609" r="4.4" fill="#FFF4DC" />
            <circle cx="57" cy="609" r="4.4" fill="#FFF4DC" />
            <circle cx="47.5" cy="609.5" r="2.1" fill="#2A211C" />
            <circle cx="57.5" cy="609.5" r="2.1" fill="#2A211C" />
            <path d="M52 614 l-2.5 3 h5 z" fill="#E0A458" />
          </g>

          {/* 飘落的花瓣 */}
          {[
            { x: 160, d: 0, c: '#F2A0B4', dur: 13 },
            { x: 380, d: 3, c: '#FFC857', dur: 16 },
            { x: 610, d: 6, c: '#C79BFF', dur: 14 },
            { x: 830, d: 1.5, c: '#FFB3E6', dur: 17 },
            { x: 1020, d: 8, c: '#F2A0B4', dur: 15 },
            { x: 1140, d: 4.5, c: '#FFD166', dur: 18 },
          ].map((p, i) => (
            <g key={i} transform={`translate(${p.x} 40)`}>
              <path
                d="M0 0 C 5 -3 9 1 4 5 C 0 8 -4 4 0 0"
                fill={p.c}
                opacity="0.75"
                style={{ animation: `petalFall ${p.dur}s linear ${p.d}s infinite` }}
              />
            </g>
          ))}

          <rect width={W} height={H} fill="url(#vignette)" pointerEvents="none" />
        </svg>
      </div>

      <div className="garden-head">
        <div className="garden-title">晚安花园</div>
        <div className="garden-caption">
          {nights.length > 0 ? `已经亮起了 ${nights.length} 个夜晚 · 左右滑动看看` : '今天读的书，会在这里开出一朵花'}
        </div>
        {(storyCount > 0 || poemCount > 0 || writingCount > 0) && (
          <div className="garden-counts">
            花 {storyCount} · 星 {poemCount} · 叶 {writingCount}
          </div>
        )}
      </div>

      {picked && picked !== 'owl' && <MemoryCard entry={picked} onClose={() => setPicked(null)} />}
      {picked === 'owl' && (
        <div className="memory-card">
          <div className="memory-top">
            <span className="memory-date">每天 · 晚上八点</span>
            <button className="memory-close" onClick={() => setPicked(null)}>×</button>
          </div>
          <div className="memory-title">小夜猫</div>
          <div className="memory-quote">「今天想读点什么呀？我在这儿等你。」</div>
          <div className="memory-meta"><span>陪你读书的伙伴</span></div>
        </div>
      )}
    </div>
  );
}
