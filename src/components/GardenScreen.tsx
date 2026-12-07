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

const MILESTONES = [
  { at: 20, text: '蝴蝶会飞进花园' },
  { at: 40, text: '会再来几只蝴蝶' },
  { at: 60, text: '萤火虫会多起来' },
  { at: 80, text: '山坡上会多一棵小树' },
  { at: 100, text: '大树会变成金色' },
  { at: 160, text: '山腰再添一棵树' },
];

const BUTTERFLY_POS: [number, number][] = [
  [540, 600], [820, 620], [260, 586], [400, 560],
  [700, 580], [960, 600], [150, 570], [1030, 620],
];

const FLOWER_SLOTS: [number, number][] = (() => {
  const out: [number, number][] = [];
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 20; i++) {
      const x = 100 + i * 54 + r * 9;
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

function Stem({ s }: { s: number }) {
  return (
    <g>
      <path
        d={`M0 0 C -2 -${7 * s} 1 -${12 * s} 0 -${17 * s}`}
        stroke="url(#stemG)"
        strokeWidth={2.4 * s}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d={`M0 ${-3 * s} C -${5 * s} ${-7 * s} -${8 * s} ${-12 * s} -${5 * s} ${-15 * s} C -${2 * s} ${-12 * s} -${1 * s} ${-8 * s} 0 ${-3 * s} Z`}
        fill="url(#leafG)"
      />
      <path d={`M-4 ${-10 * s} L -1 ${-5 * s}`} stroke="rgba(180,220,170,0.35)" strokeWidth={0.7 * s} strokeLinecap="round" />
      <path
        d={`M0 ${-5 * s} C ${4 * s} ${-9 * s} ${7 * s} ${-14 * s} ${4 * s} ${-17 * s} C ${1 * s} ${-14 * s} 0 ${-9 * s} 0 ${-5 * s} Z`}
        fill="url(#leafG2)"
      />
    </g>
  );
}

/* 六种拟物花朵 */
function Flower({ kind, x, y, color: _color, s = 1 }: { kind: number; x: number; y: number; color: string; s?: number }) {
  const k = ((kind % 6) + 6) % 6;

  if (k === 0) {
    // 郁金香
    return (
      <g transform={`translate(${x} ${y})`}>
        <ellipse cx="2" cy="0.5" rx={8 * s} ry={2 * s} fill="#0A140E" opacity="0.35" />
        <Stem s={s} />
        <path
          d={`M0 ${-17 * s} C ${-9 * s} ${-19 * s} ${-10.5 * s} ${-30 * s} ${-5 * s} ${-38 * s} C ${-3 * s} ${-32 * s} ${-2 * s} ${-31 * s} 0 ${-29 * s} C ${2 * s} ${-31 * s} ${3 * s} ${-32 * s} ${5 * s} ${-38 * s} C ${10.5 * s} ${-30 * s} ${9 * s} ${-19 * s} 0 ${-17 * s} Z`}
          fill="url(#tulipBase)"
        />
        <path
          d={`M${-1.5 * s} ${-18 * s} C ${-6 * s} ${-22 * s} ${-6 * s} ${-30 * s} ${-3 * s} ${-35 * s} C ${-1.5 * s} ${-29 * s} ${-1 * s} ${-24 * s} ${-1.5 * s} ${-18 * s} Z`}
          fill="rgba(255,255,255,0.22)"
        />
        <path
          d={`M${1.5 * s} ${-18 * s} C ${6 * s} ${-22 * s} ${6 * s} ${-30 * s} ${3 * s} ${-35 * s} C ${1.5 * s} ${-29 * s} ${1 * s} ${-24 * s} ${1.5 * s} ${-18 * s} Z`}
          fill="rgba(0,0,0,0.16)"
        />
        <path d={`M${-3 * s} ${-34 * s} Q 0 ${-27 * s} ${-1 * s} ${-20 * s}`} stroke={`rgba(255,255,255,0.4)`} strokeWidth={1.1 * s} fill="none" strokeLinecap="round" />
      </g>
    );
  }

  if (k === 1) {
    // 雏菊
    return (
      <g transform={`translate(${x} ${y})`}>
        <ellipse cx="2" cy="0.5" rx={8 * s} ry={2 * s} fill="#0A140E" opacity="0.35" />
        <Stem s={s} />
        {Array.from({ length: 9 }, (_, i) => {
          const a = (i * Math.PI * 2) / 9;
          const px = Math.cos(a) * 5.6 * s;
          const py = -23 * s + Math.sin(a) * 5.6 * s;
          return (
            <g key={i} transform={`rotate(${i * 40} ${px} ${py})`}>
              <ellipse cx={px} cy={py} rx={4.4 * s} ry={2.6 * s} fill="url(#daisyPetal)" />
              <ellipse cx={px - 1.1 * s} cy={py - 0.8 * s} rx={2 * s} ry={1 * s} fill="rgba(255,255,255,0.55)" />
            </g>
          );
        })}
        <circle cx="0" cy={-23 * s} r={3.4 * s} fill="url(#daisyCenter)" />
        <circle cx={-0.9 * s} cy={-24 * s} r={1.1 * s} fill="rgba(255,255,255,0.7)" />
      </g>
    );
  }

  if (k === 2) {
    // 玫瑰
    return (
      <g transform={`translate(${x} ${y})`}>
        <ellipse cx="2" cy="0.5" rx={8 * s} ry={2 * s} fill="#0A140E" opacity="0.35" />
        <Stem s={s} />
        <circle cx="0" cy={-24 * s} r={8.6 * s} fill="url(#roseOuter)" />
        <path
          d={`M ${-5 * s} ${-24 * s} a ${5 * s} ${5 * s} 0 1 1 5 ${5 * s} a ${3.4 * s} ${3.4 * s} 0 1 0 3.4 ${-3.4 * s}`}
          stroke="rgba(110,18,44,0.5)"
          strokeWidth={1.4 * s}
          fill="none"
          strokeLinecap="round"
        />
        <path
          d={`M ${-2 * s} ${-24 * s} a ${2 * s} ${2 * s} 0 1 1 2 ${2 * s}`}
          stroke="rgba(255,190,208,0.4)"
          strokeWidth={1 * s}
          fill="none"
          strokeLinecap="round"
        />
        <circle cx={-3.4 * s} cy={-28 * s} r={1.5 * s} fill="rgba(255,255,255,0.28)" />
      </g>
    );
  }

  if (k === 3) {
    // 向日葵
    return (
      <g transform={`translate(${x} ${y})`}>
        <ellipse cx="2" cy="0.5" rx={9 * s} ry={2.2 * s} fill="#0A140E" opacity="0.35" />
        <Stem s={s} />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI * 2) / 12;
          const px = Math.cos(a) * 7.4 * s;
          const py = -25 * s + Math.sin(a) * 7.4 * s;
          return (
            <g key={i} transform={`rotate(${i * 30} ${px} ${py})`}>
              <ellipse cx={px} cy={py} rx={4.2 * s} ry={2 * s} fill="url(#sunPetal)" />
            </g>
          );
        })}
        <circle cx="0" cy={-25 * s} r={5.2 * s} fill="url(#sunCenter)" />
        {[[-1.6, -26.4], [1.4, -25.4], [0, -23.6], [-2.4, -24.6], [1.8, -27.2]].map(([dx, dy], i) => (
          <circle key={i} cx={dx * s} cy={dy * s} r={0.9 * s} fill="rgba(60,32,16,0.65)" />
        ))}
        <circle cx={-1.8 * s} cy={-27.6 * s} r={1.2 * s} fill="rgba(255,255,255,0.25)" />
      </g>
    );
  }

  if (k === 4) {
    // 铃兰
    return (
      <g transform={`translate(${x} ${y})`}>
        <ellipse cx="2" cy="0.5" rx={7 * s} ry={2 * s} fill="#0A140E" opacity="0.35" />
        <Stem s={s} />
        <path d={`M0 ${-17 * s} C -2 -${23 * s} -6 ${-28 * s} -7 ${-33 * s}`} stroke="url(#stemG)" strokeWidth={1.6 * s} fill="none" strokeLinecap="round" />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${(-6 + i * 2.4) * s} ${(-28 + i * 3.2) * s})`}>
            <path d={`M0 0 C -4.4 ${2.6 * s} -4.8 ${8 * s} 0 ${9 * s} C ${4.8 * s} ${8 * s} ${4.4 * s} ${2.6 * s} 0 0 Z`} fill="url(#bellPetal)" />
            <ellipse cx="0" cy={8.2 * s} rx={3.2 * s} ry={1.1 * s} fill="rgba(60,30,90,0.45)" />
            <circle cx={-1.2 * s} cy={3.6 * s} r={0.9 * s} fill="rgba(255,255,255,0.55)" />
          </g>
        ))}
      </g>
    );
  }

  // 薰衣草
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="1" cy="0.5" rx={5 * s} ry={1.7 * s} fill="#0A140E" opacity="0.35" />
      <path d={`M0 0 C -2 -${6 * s} 1 -${11 * s} 0 -${15 * s}`} stroke="url(#stemG)" strokeWidth={1.8 * s} fill="none" strokeLinecap="round" />
      <path
        d={`M0 ${-2 * s} C -${4 * s} ${-5 * s} -${6 * s} ${-9 * s} -${4 * s} ${-12 * s} C -${1 * s} ${-10 * s} 0 ${-6 * s} 0 ${-2 * s} Z`}
        fill="url(#leafG)"
      />
      <path d={`M0 ${-15 * s} L 0 ${-35 * s}`} stroke="url(#stemG)" strokeWidth={1.5 * s} strokeLinecap="round" />
      {Array.from({ length: 7 }, (_, i) => {
        const cy = (-17 - i * 2.7) * s;
        const rr = (2.2 - i * 0.13) * s;
        return (
          <g key={i}>
            <circle cx={-2.1 * s} cy={cy} r={rr} fill="url(#lavPetal)" />
            <circle cx={2.1 * s} cy={cy} r={rr} fill="url(#lavPetal)" />
            <circle cx="0" cy={cy - 1.1 * s} r={rr * 0.85} fill="url(#lavTip)" />
            <circle cx={-2.6 * s} cy={cy - 0.4 * s} r={rr * 0.32} fill="rgba(255,255,255,0.4)" />
          </g>
        );
      })}
    </g>
  );
}

function Leaf({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="1" cy="1" rx={6 * s} ry={1.6 * s} fill="#0A140E" opacity="0.3" />
      <path d="M0 0 C -3 -8 1 -16 6 -19" stroke="url(#stemG)" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <path d={`M${2 * s} ${-8 * s} c -5 -3 -7 -8 -3 -11 c 5 1 7 5 3 11 z`} fill="url(#leafG)" />
      <path d={`M${-1 * s} ${-13 * s} c 4 -4 9 -3 9 1 c -4 4 -8 4 -9 -1 z`} fill="url(#leafG2)" />
      <path d={`M${1.2 * s} ${-9 * s} L ${-0.4 * s} ${-16 * s}`} stroke="rgba(180,220,170,0.35)" strokeWidth="0.8" strokeLinecap="round" />
    </g>
  );
}

function Tree({ x, base, s = 1, gold = false }: { x: number; base: number; s?: number; gold?: boolean }) {
  return (
    <g>
      {gold && <circle cx={x} cy={base - 46 * s} r={36 * s} fill="url(#warmGlow)" opacity="0.35" />}
      <ellipse cx={x} cy={base + 2} rx={30 * s} ry={7 * s} fill="#050C08" opacity="0.5" />
      <path
        d={`M${x - 5 * s} ${base} C ${x - 4 * s} ${base - 18 * s} ${x - 7 * s} ${base - 24 * s} ${x - 3 * s} ${base - 32 * s} L ${x + 4 * s} ${base - 32 * s} C ${x + 7 * s} ${base - 24 * s} ${x + 5 * s} ${base - 18 * s} ${x + 6 * s} ${base} Z`}
        fill="url(#trunkG)"
      />
      <path d={`M${x - 2 * s} ${base - 4 * s} C ${x - 2 * s} ${base - 16 * s} ${x - 3 * s} ${base - 22 * s} ${x - 1 * s} ${base - 30 * s}`} stroke="rgba(255,220,180,0.18)" strokeWidth={1.4 * s} fill="none" />
      <circle cx={x} cy={base - 52 * s} r={24 * s} fill="url(#canopyDark)" />
      <circle cx={x - 16 * s} cy={base - 38 * s} r={17 * s} fill="url(#canopyDark)" />
      <circle cx={x + 16 * s} cy={base - 40 * s} r={16 * s} fill="url(#canopyDark)" />
      <circle cx={x + 1 * s} cy={base - 64 * s} r={13 * s} fill="url(#canopyDark)" />
      <circle cx={x - 4 * s} cy={base - 56 * s} r={18 * s} fill="url(#canopy)" />
      <circle cx={x - 18 * s} cy={base - 42 * s} r={13 * s} fill="url(#canopy)" />
      <circle cx={x + 12 * s} cy={base - 46 * s} r={13 * s} fill="url(#canopy)" />
      <circle cx={x - 8 * s} cy={base - 62 * s} r={11 * s} fill="url(#canopyLight)" />
      <circle cx={x + 4 * s} cy={base - 50 * s} r={12 * s} fill="url(#canopy)" />
      {gold && (
        <>
          <circle cx={x - 10 * s} cy={base - 44 * s} r="2" fill="#FFD98A" />
          <circle cx={x + 9 * s} cy={base - 54 * s} r="2" fill="#FFD98A" />
          <circle cx={x + 16 * s} cy={base - 34 * s} r="2" fill="#FFD98A" />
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
        <ellipse cx="0" cy="0" rx="10" ry="2.8" fill="#050C08" opacity="0.55" />
        <ellipse cx="-6" cy="-9" rx="3.2" ry="7" transform="rotate(-12 -6 -9)" fill="url(#furWhite)" />
        <ellipse cx="-5.4" cy="-9" rx="1.3" ry="4.4" transform="rotate(-12 -6 -9)" fill="#F2C4CE" opacity="0.8" />
        <ellipse cx="6" cy="-10" rx="3.2" ry="7" transform="rotate(10 6 -10)" fill="url(#furWhite)" />
        <ellipse cx="5.4" cy="-10" rx="1.3" ry="4.4" transform="rotate(10 6 -10)" fill="#F2C4CE" opacity="0.8" />
        <ellipse cx="0" cy="-7" rx="7.4" ry="8" fill="url(#furWhite)" />
        <ellipse cx="2" cy="-5.5" rx="4" ry="3" fill="rgba(0,0,0,0.07)" />
        <circle cx="-2.6" cy="-9" r="1.1" fill="#2A211C" />
        <circle cx="2.6" cy="-9" r="1.1" fill="#2A211C" />
        <circle cx="-2.3" cy="-9.4" r="0.4" fill="#fff" />
        <circle cx="2.9" cy="-9.4" r="0.4" fill="#fff" />
        <path d="M-1 -6 q1 1 2 0" stroke="#B06A7E" strokeWidth="0.9" fill="none" />
      </g>
    </g>
  );
}

function Cat({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="14" ry="3.4" fill="#050C08" opacity="0.55" />
      <ellipse cx="0" cy="-8" rx="9" ry="7" fill="url(#furGinger)" />
      <path d="M9 -10 q8 -3 6 6" stroke="url(#furGinger)" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <circle cx="0" cy="-15" r="6.4" fill="url(#furGinger)" />
      <path d="M-6 -19 l-1 -5 l4 2 z" fill="#C98A55" />
      <path d="M6 -19 l1 -5 l-4 2 z" fill="#C98A55" />
      <ellipse cx="2.4" cy="-13.6" rx="3.4" ry="2.4" fill="rgba(255,240,220,0.28)" />
      <circle cx="-2.2" cy="-16" r="1.1" fill="#2A211C" />
      <circle cx="2.2" cy="-16" r="1.1" fill="#2A211C" />
      <circle cx="-1.8" cy="-16.4" r="0.4" fill="#fff" />
      <circle cx="2.6" cy="-16.4" r="0.4" fill="#fff" />
      <path d="M0 -13.4 q.8 .8 1.6 0" stroke="#B06A7E" strokeWidth="0.9" fill="none" />
    </g>
  );
}

function Fawn({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="15" ry="3.2" fill="#050C08" opacity="0.5" />
      {[-8, -3, 4, 9].map((dx) => (
        <rect key={dx} x={dx} y="-11" width="2.2" height="11" rx="1" fill="url(#furBrown)" />
      ))}
      <ellipse cx="0" cy="-16" rx="12" ry="6.4" fill="url(#furBrown)" />
      <path d="M10 -20 q6 -2 5 4" stroke="url(#furBrown)" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="14" cy="-22" r="4.4" fill="url(#furBrown)" />
      <path d="M12 -26 l-2 -4 l3 1 z" fill="#9A6A4C" />
      <path d="M16 -26 l2 -4 l-3 1 z" fill="#9A6A4C" />
      <ellipse cx="16" cy="-22.6" rx="2" ry="1.4" fill="rgba(255,240,220,0.3)" />
      <circle cx="15.4" cy="-22.6" r="0.9" fill="#2A211C" />
      <circle cx="-3" cy="-22" r="1" fill="#E8D2B8" opacity="0.85" />
      <circle cx="2" cy="-23" r="1" fill="#E8D2B8" opacity="0.75" />
      <circle cx="0" cy="-19" r="1" fill="#E8D2B8" opacity="0.7" />
    </g>
  );
}

function Frog({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g style={{ animation: 'hop 5s ease-in-out infinite' }}>
        <ellipse cx="0" cy="0" rx="8.5" ry="2.6" fill="#050C08" opacity="0.55" />
        <ellipse cx="0" cy="-5" rx="7" ry="5.4" fill="url(#frogBody)" />
        <circle cx="-3.2" cy="-10" r="3" fill="url(#frogBody)" />
        <circle cx="3.2" cy="-10" r="3" fill="url(#frogBody)" />
        <circle cx="-3.2" cy="-10.4" r="1.3" fill="#2A211C" />
        <circle cx="3.2" cy="-10.4" r="1.3" fill="#2A211C" />
        <circle cx="-2.8" cy="-10.9" r="0.45" fill="#fff" />
        <circle cx="3.6" cy="-10.9" r="0.45" fill="#fff" />
        <path d="M-2 -5.4 q2 1.6 4 0" stroke="#3E5C46" strokeWidth="0.9" fill="none" />
        <ellipse cx="0" cy="-7.8" rx="3.4" ry="1.4" fill="rgba(230,255,220,0.25)" />
      </g>
    </g>
  );
}

function Snail({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="9.5" ry="2.2" fill="#050C08" opacity="0.5" />
      <path d="M-8 0 q2 -4 6 -3 q5 1 5 -2" stroke="url(#furWhite)" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <circle cx="-1" cy="-5.4" r="5.6" fill="url(#shellG)" />
      <path d="M-1 -5.4 a3.2 3.2 0 1 0 2.4 3" stroke="rgba(255,230,200,0.55)" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      <circle cx="-8.6" cy="-4.4" r="1.1" fill="#2A211C" />
      <path d="M-9.4 -5.4 l-1 -2.4 M-7.8 -5.4 l1 -2.4" stroke="#2A211C" strokeWidth="0.8" strokeLinecap="round" />
    </g>
  );
}

function Bird({ x, y, s = 1, delay = 0 }: { x: number; y: number; s?: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g style={{ animation: `floaty 7s ease-in-out ${delay}s infinite` }}>
        <path d="M-8 0 q4 -4 8 0 q4 -4 8 0" stroke="#B48AD8" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.75" />
      </g>
    </g>
  );
}

function Mushroom({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="0.5" rx="6" ry="1.6" fill="#050C08" opacity="0.45" />
      <path d="M-1.6 0 C -2 -4 2 -4 1.6 0 Z" fill="url(#mushStem)" />
      <path d="M-6.4 -3.6 a6.4 5.4 0 0 1 12.8 0 z" fill="url(#mushCap)" />
      <path d="M-4.4 -5.4 a4.4 3.4 0 0 1 8.8 0 z" fill="rgba(255,190,200,0.18)" />
      <circle cx="-2.8" cy="-7.2" r="1.1" fill="#FFF1E8" opacity="0.9" />
      <circle cx="2.2" cy="-7.8" r="0.9" fill="#FFF1E8" opacity="0.8" />
      <circle cx="0.6" cy="-5.4" r="0.7" fill="#FFF1E8" opacity="0.7" />
    </g>
  );
}

function Stone({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="0.4" rx="8" ry="2" fill="#050C08" opacity="0.4" />
      <path d="M-7 0 C -8.4 -4.4 -4 -6.6 0 -6.6 C 5 -6.6 8.4 -4.4 7 0 Z" fill="url(#stoneG)" />
      <path d="M-4.4 -4.8 C -3 -5.8 1 -6 3.2 -5" stroke="rgba(200,210,225,0.35)" strokeWidth="1.1" fill="none" strokeLinecap="round" />
      <path d="M2 -2.4 C 3.4 -3 5 -3 5.8 -2.4" stroke="rgba(20,25,35,0.4)" strokeWidth="0.9" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Butterfly({ x, y, delay = 0 }: { x: number; y: number; delay?: number }) {
  return (
    <g style={{ animation: `floaty 6s ease-in-out ${delay}s infinite` }}>
      <path d={`M${x} ${y} c -9 -9 -17 -2 -10 7 c -6 9 7 11 10 2`} fill="url(#wingPink)" opacity="0.95" />
      <path d={`M${x} ${y} c 9 -9 17 -2 10 7 c 6 9 -7 11 -10 2`} fill="url(#wingPink2)" opacity="0.95" />
      <path d={`M${x - 6} ${y - 3} q 3 3 1 7`} stroke="rgba(255,255,255,0.5)" strokeWidth="0.9" fill="none" />
      <path d={`M${x + 6} ${y - 3} q -3 3 -1 7`} stroke="rgba(255,255,255,0.4)" strokeWidth="0.9" fill="none" />
      <ellipse cx={x} cy={y} rx="1.4" ry="3.4" fill="#4A3038" />
    </g>
  );
}

/* ------------------------------ 场景装饰 ------------------------------ */

function House({ lit = true }: { lit?: boolean }) {
  return (
    <g transform="translate(1015 548)">
      <ellipse cx="0" cy="2" rx="46" ry="10" fill="#050C08" opacity="0.5" />
      <circle cx="0" cy="-30" r="60" fill="url(#warmGlow)" opacity={lit ? 0.4 : 0.06} style={{ transition: 'opacity 0.9s ease' }} />
      <rect x="-32" y="-40" width="64" height="42" rx="2" fill="url(#wallG)" />
      {[-32, -24, -16, -8, 0, 8, 16, 24].map((x) => (
        <path key={x} d={`M${x} -40 V 2`} stroke="rgba(0,0,0,0.18)" strokeWidth="0.8" />
      ))}
      {[-32, -22, -12, -2, 8].map((y) => (
        <path key={y} d={`M-32 ${y} H 32`} stroke="rgba(0,0,0,0.14)" strokeWidth="0.7" />
      ))}
      <path d="M-42 -38 L 0 -74 L 42 -38 Z" fill="url(#roofG)" />
      {[-32, -20, -8, 4, 16, 28].map((x, i) => (
        <path key={i} d={`M${x} -38 L ${x + 12} -46`} stroke="rgba(255,255,255,0.10)" strokeWidth="1.2" />
      ))}
      <path d="M-42 -38 L 0 -74 L 0 -74 L -8 -38 Z" fill="rgba(255,255,255,0.06)" />
      <rect x="16" y="-18" width="9" height="20" rx="1.5" fill="#1A1220" />
      <circle cx="22" cy="-8" r="0.8" fill="#C9A87A" />
      <rect x="-9" y="-24" width="20" height="18" rx="1.5" fill="url(#windowG)" opacity={lit ? 1 : 0.2} style={{ transition: 'opacity 0.9s ease' }} />
      <path d="M-9 -15 h20 M1 -24 v18" stroke="#241A28" strokeWidth="1.6" />
      <rect x="-9" y="-24" width="20" height="18" rx="1.5" fill="none" stroke="rgba(255,230,170,0.35)" strokeWidth="1" />
      <path d="M-6 -20 h5 v3 h-5 z" fill="rgba(255,255,255,0.25)" />
    </g>
  );
}

function Bridge({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="4" rx="26" ry="4" fill="#050C08" opacity="0.35" />
      <path d="M-24 0 q24 -13 48 0" stroke="#5A4030" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M-24 2 q24 -11 48 0" stroke="#8A6248" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {[-16, -6, 4, 14].map((dx) => (
        <g key={dx}>
          <path d={`M${dx} ${-4} v-8`} stroke="#6B4E3D" strokeWidth="1.8" />
          <circle cx={dx} cy={-12.4} r="1" fill="#8A6248" />
        </g>
      ))}
      <path d="M-18 -11 q20 -11 36 0" stroke="#8A6248" strokeWidth="2" fill="none" />
    </g>
  );
}

function Lamp({ x, y, lit = true }: { x: number; y: number; lit?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="1" rx="6" ry="1.8" fill="#050C08" opacity="0.5" />
      <path d="M0 0 V-22" stroke="#2E2430" strokeWidth="2.6" />
      <path d="M0 0 V-22" stroke="rgba(255,220,180,0.18)" strokeWidth="1" />
      <path d="M-5.4 -22 h10.8 l-2.2 6 h-6.4 z" fill="#2E2430" />
      <circle cx="0" cy="-24.4" r="3.2" fill="#FFE9B0" opacity={lit ? 1 : 0.25} style={{ transition: 'opacity 0.9s ease' }} />
      <circle cx="0" cy="-24.4" r="7" fill="url(#warmGlow)" opacity={lit ? 0.9 : 0.1} style={{ transition: 'opacity 0.9s ease' }} />
      <circle cx="-0.8" cy="-25.2" r="1" fill="rgba(255,255,255,0.6)" />
    </g>
  );
}

function Swing({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="1" rx="18" ry="3" fill="#050C08" opacity="0.5" />
      <g style={{ animation: 'swing 5.5s ease-in-out infinite', transformOrigin: '0px -38px' }}>
        <path d="M-12 0 L-6 -38" stroke="url(#trunkG)" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M12 0 L6 -38" stroke="url(#trunkG)" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M-20 -38 H20" stroke="url(#trunkG)" strokeWidth="3" strokeLinecap="round" />
        <path d="M-6 -38 V-12 M6 -38 V-12" stroke="#C9B08A" strokeWidth="1.1" />
        <rect x="-9" y="-12" width="18" height="3.4" rx="1.6" fill="#8A6248" />
        <rect x="-9" y="-12" width="18" height="1.2" rx="0.6" fill="rgba(255,220,180,0.25)" />
      </g>
    </g>
  );
}

/* ------------------------------ 主场景 ------------------------------ */

export default function GardenScreen() {
  const [picked, setPicked] = useState<Entry | 'owl' | null>(null);
  const [lightsOn, setLightsOn] = useState(true);
  const [pulse, setPulse] = useState<Record<string, number>>({});
  const [animalPos, setAnimalPos] = useState<Record<string, number>>({});
  const bump = (k: string) => setPulse((p) => ({ ...p, [k]: (p[k] ?? 0) + 1 }));
  const moveAnimal = (id: string) => {
    setAnimalPos((p) => {
      const cur = p[id] ?? 0;
      let next = cur + 10;
      if (next > 14) next = -10;
      return { ...p, [id]: next };
    });
    bump(id);
  };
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

  const meadowGlow = Math.min(0.3, 0.08 + Math.floor(storyCount / 40) * 0.035);
  const butterflyCount = storyCount >= 20 ? Math.min(8, 3 + Math.floor(storyCount / 20)) : 0;
  const hasGroveTree = storyCount >= 80;
  const hasFarTree = storyCount >= 160;
  const hasAnimals = storyCount >= 10;
  const latestStoryId = storyCount ? stories[storyCount - 1].id ?? null : null;
  const nextMilestone = MILESTONES.find((m) => m.at > storyCount);

  const focusRef = useRef(false);
  useEffect(() => {
    if (focusRef.current || !stories.length || !scrollRef.current) return;
    focusRef.current = true;
    const el = scrollRef.current;
    const slot = Math.min(FLOWER_SLOTS.length - 1, Math.floor((stories.length - 1) / flowerPer));
    const fx = FLOWER_SLOTS[slot][0];
    const scale = el.clientHeight / H;
    const target = fx * scale - el.clientWidth / 2;
    el.scrollLeft = Math.max(0, Math.min(target, el.scrollWidth - el.clientWidth));
  }, [stories.length, flowerPer]);

  return (
    <div className="garden">
      <div className="garden-scroll" ref={scrollRef}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMinYMax meet" className="garden-svg">
          <defs>
            {/* 天空与远山 */}
            <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#050714" />
              <stop offset="30%" stopColor="#0E1430" />
              <stop offset="58%" stopColor="#1B2148" />
              <stop offset="80%" stopColor="#2E2A4E" />
              <stop offset="100%" stopColor="#4A3448" />
            </linearGradient>
            <radialGradient id="milkyG" cx="0.42" cy="0.36" r="0.5">
              <stop offset="0%" stopColor="#6A5A9A" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#6A5A9A" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="hillFarG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4A4878" />
              <stop offset="45%" stopColor="#33325A" />
              <stop offset="100%" stopColor="#222244" />
            </linearGradient>
            <linearGradient id="hillMidG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#33455C" />
              <stop offset="100%" stopColor="#1A2634" />
            </linearGradient>
            <linearGradient id="hillNearG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#25402F" />
              <stop offset="55%" stopColor="#182A1F" />
              <stop offset="100%" stopColor="#0C1712" />
            </linearGradient>
            <linearGradient id="groundG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2A4632" />
              <stop offset="60%" stopColor="#1A2C20" />
              <stop offset="100%" stopColor="#0D1811" />
            </linearGradient>
            <radialGradient id="groundLight" cx="0.5" cy="0.6" r="0.6">
              <stop offset="0%" stopColor="#8AA86A" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#8AA86A" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="moonGlow">
              <stop offset="0%" stopColor="#FFF3D0" stopOpacity="0.5" />
              <stop offset="45%" stopColor="#FFE9C0" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#FFE9C0" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="streakG" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFF8E0" stopOpacity="0" />
              <stop offset="100%" stopColor="#FFF8E0" stopOpacity="0.85" />
            </linearGradient>
            <radialGradient id="moonSphere" cx="0.38" cy="0.34" r="0.75">
              <stop offset="0%" stopColor="#FFFDF2" />
              <stop offset="55%" stopColor="#F7EBC8" />
              <stop offset="100%" stopColor="#D9C38E" />
            </radialGradient>
            <radialGradient id="warmGlow">
              <stop offset="0%" stopColor="#FFD98A" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#FFD98A" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="vignetteG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#000" stopOpacity="0.32" />
              <stop offset="25%" stopColor="#000" stopOpacity="0" />
              <stop offset="80%" stopColor="#000" stopOpacity="0" />
              <stop offset="100%" stopColor="#000" stopOpacity="0.42" />
            </linearGradient>

            {/* 材质 */}
            <linearGradient id="stemG" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#2E4A36" />
              <stop offset="45%" stopColor="#4E7A57" />
              <stop offset="100%" stopColor="#24402C" />
            </linearGradient>
            <radialGradient id="leafG" cx="0.35" cy="0.3" r="0.8">
              <stop offset="0%" stopColor="#7FB06E" />
              <stop offset="100%" stopColor="#2E5A3A" />
            </radialGradient>
            <radialGradient id="leafG2" cx="0.6" cy="0.3" r="0.8">
              <stop offset="0%" stopColor="#8FC07A" />
              <stop offset="100%" stopColor="#33613E" />
            </radialGradient>
            <linearGradient id="trunkG" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#2A1D16" />
              <stop offset="40%" stopColor="#5A4030" />
              <stop offset="70%" stopColor="#6B4E3D" />
              <stop offset="100%" stopColor="#2E2118" />
            </linearGradient>
            <radialGradient id="canopy" cx="0.35" cy="0.28" r="0.85">
              <stop offset="0%" stopColor="#4A7A52" />
              <stop offset="55%" stopColor="#2C5238" />
              <stop offset="100%" stopColor="#17301F" />
            </radialGradient>
            <radialGradient id="canopyLight" cx="0.35" cy="0.25" r="0.8">
              <stop offset="0%" stopColor="#6E9A6A" />
              <stop offset="100%" stopColor="#2E5438" />
            </radialGradient>
            <radialGradient id="canopyDark" cx="0.5" cy="0.5" r="0.8">
              <stop offset="0%" stopColor="#1E3A28" />
              <stop offset="100%" stopColor="#0F2016" />
            </radialGradient>
            <linearGradient id="wallG" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#3E2C3E" />
              <stop offset="45%" stopColor="#4E3548" />
              <stop offset="100%" stopColor="#2A1C2C" />
            </linearGradient>
            <linearGradient id="roofG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5A3A5E" />
              <stop offset="100%" stopColor="#2A1A32" />
            </linearGradient>
            <radialGradient id="windowG" cx="0.5" cy="0.4" r="0.7">
              <stop offset="0%" stopColor="#FFF4C8" />
              <stop offset="60%" stopColor="#FFD98A" />
              <stop offset="100%" stopColor="#D9A05A" />
            </radialGradient>
            <radialGradient id="pondG">
              <stop offset="0%" stopColor="#4A7090" />
              <stop offset="60%" stopColor="#284A66" />
              <stop offset="100%" stopColor="#14263A" />
            </radialGradient>

            {/* 花朵 */}
            <linearGradient id="tulipBase" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFB6CA" />
              <stop offset="55%" stopColor="#F07C98" />
              <stop offset="100%" stopColor="#B84463" />
            </linearGradient>
            <radialGradient id="daisyPetal" cx="0.4" cy="0.3" r="0.85">
              <stop offset="0%" stopColor="#FFFDF4" />
              <stop offset="70%" stopColor="#FFEFC4" />
              <stop offset="100%" stopColor="#E8C77E" />
            </radialGradient>
            <radialGradient id="daisyCenter" cx="0.4" cy="0.35" r="0.8">
              <stop offset="0%" stopColor="#FFE9A0" />
              <stop offset="100%" stopColor="#D99A2E" />
            </radialGradient>
            <radialGradient id="roseOuter" cx="0.38" cy="0.3" r="0.85">
              <stop offset="0%" stopColor="#FFA8BC" />
              <stop offset="55%" stopColor="#E05A7A" />
              <stop offset="100%" stopColor="#9E2E4E" />
            </radialGradient>
            <linearGradient id="sunPetal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFE38A" />
              <stop offset="100%" stopColor="#F09A2E" />
            </linearGradient>
            <radialGradient id="sunCenter" cx="0.4" cy="0.35" r="0.8">
              <stop offset="0%" stopColor="#B57A50" />
              <stop offset="100%" stopColor="#5A3018" />
            </radialGradient>
            <radialGradient id="bellPetal" cx="0.4" cy="0.3" r="0.85">
              <stop offset="0%" stopColor="#F0E2FF" />
              <stop offset="55%" stopColor="#BE9AF0" />
              <stop offset="100%" stopColor="#7A55B8" />
            </radialGradient>
            <radialGradient id="lavPetal" cx="0.35" cy="0.3" r="0.8">
              <stop offset="0%" stopColor="#DCD2FF" />
              <stop offset="100%" stopColor="#8E7AD8" />
            </radialGradient>
            <radialGradient id="lavTip" cx="0.5" cy="0.4" r="0.8">
              <stop offset="0%" stopColor="#F4EEFF" />
              <stop offset="100%" stopColor="#A99AEA" />
            </radialGradient>

            {/* 动物 */}
            <radialGradient id="furWhite" cx="0.38" cy="0.3" r="0.85">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="70%" stopColor="#F2E9E2" />
              <stop offset="100%" stopColor="#C9B8AE" />
            </radialGradient>
            <radialGradient id="furGinger" cx="0.38" cy="0.3" r="0.85">
              <stop offset="0%" stopColor="#F2C48E" />
              <stop offset="65%" stopColor="#D9A46E" />
              <stop offset="100%" stopColor="#A87A4E" />
            </radialGradient>
            <radialGradient id="furBrown" cx="0.4" cy="0.3" r="0.85">
              <stop offset="0%" stopColor="#C99A72" />
              <stop offset="65%" stopColor="#A87454" />
              <stop offset="100%" stopColor="#7A4E36" />
            </radialGradient>
            <radialGradient id="frogBody" cx="0.38" cy="0.28" r="0.85">
              <stop offset="0%" stopColor="#9ACC84" />
              <stop offset="60%" stopColor="#6FA35F" />
              <stop offset="100%" stopColor="#3E6B3A" />
            </radialGradient>
            <radialGradient id="shellG" cx="0.38" cy="0.3" r="0.85">
              <stop offset="0%" stopColor="#E0B088" />
              <stop offset="70%" stopColor="#B98A6A" />
              <stop offset="100%" stopColor="#8A5E44" />
            </radialGradient>
            <radialGradient id="mushCap" cx="0.38" cy="0.3" r="0.85">
              <stop offset="0%" stopColor="#F28AA0" />
              <stop offset="70%" stopColor="#D96A84" />
              <stop offset="100%" stopColor="#A03E58" />
            </radialGradient>
            <linearGradient id="mushStem" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#C9B49A" />
              <stop offset="50%" stopColor="#F0DFC8" />
              <stop offset="100%" stopColor="#BFA98E" />
            </linearGradient>
            <radialGradient id="stoneG" cx="0.36" cy="0.3" r="0.85">
              <stop offset="0%" stopColor="#8A94A6" />
              <stop offset="60%" stopColor="#5A6170" />
              <stop offset="100%" stopColor="#333A48" />
            </radialGradient>
            <radialGradient id="wingPink" cx="0.3" cy="0.3" r="0.9">
              <stop offset="0%" stopColor="#FFD0DC" />
              <stop offset="100%" stopColor="#E88AA6" />
            </radialGradient>
            <radialGradient id="wingPink2" cx="0.7" cy="0.3" r="0.9">
              <stop offset="0%" stopColor="#FFD0DC" />
              <stop offset="100%" stopColor="#C96A8A" />
            </radialGradient>

            <radialGradient id="vignette" gradientUnits="userSpaceOnUse" cx={W / 2} cy="380" r="760">
              <stop offset="55%" stopColor="#000" stopOpacity="0" />
              <stop offset="100%" stopColor="#000" stopOpacity="0.3" />
            </radialGradient>
          </defs>

          {/* 夜空 */}
          <rect width={W} height={H} fill="url(#skyG)" />
          <rect width={W} height={H} fill="url(#milkyG)" />

          {/* 月亮：点一下关灯 / 开灯 */}
          <g data-kind="moon" onClick={() => setLightsOn((v) => !v)} className="garden-hit">
            <circle cx="330" cy="104" r="110" fill="url(#moonGlow)" opacity={lightsOn ? 1 : 0.22} style={{ transition: 'opacity 0.9s ease' }} />
            <circle cx="330" cy="104" r="28" fill="url(#moonSphere)" opacity={lightsOn ? 1 : 0.45} style={{ transition: 'opacity 0.9s ease' }} />
            <g opacity={lightsOn ? 1 : 0.4} style={{ transition: 'opacity 0.9s ease' }}>
              <circle cx="321" cy="97" r="6.4" fill="rgba(200,175,120,0.35)" />
              <circle cx="339" cy="113" r="4.4" fill="rgba(200,175,120,0.28)" />
              <circle cx="341" cy="93" r="2.8" fill="rgba(200,175,120,0.22)" />
              <circle cx="324" cy="116" r="3.2" fill="rgba(200,175,120,0.2)" />
              <circle cx="326" cy="96" r="10" fill="rgba(255,255,255,0.28)" />
            </g>
          </g>

          {/* 星星 */}
          {STARS.map(([x, y], i) => (
            <g key={i} opacity={0.32 + (i % 5) * 0.13} style={{ animation: `twinkle ${2.4 + (i % 5) * 0.55}s ease-in-out ${(i % 7) * 0.21}s infinite` }}>
              <circle cx={x} cy={y} r={3 + (i % 3)} fill="#FFF3D0" opacity="0.12" />
              <circle cx={x} cy={y} r={0.8 + (i % 4) * 0.25} fill="#FFF8E0" />
            </g>
          ))}

          {/* 流星 */}
          <g style={{ animation: 'shooting 11s linear 2s infinite' }}>
            <line x1="900" y1="70" x2="854" y2="94" stroke="url(#streakG)" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="854" cy="94" r="1.7" fill="#FFF8E0" />
          </g>
          <g style={{ animation: 'shooting 14s linear 7s infinite' }}>
            <line x1="620" y1="40" x2="578" y2="62" stroke="url(#streakG)" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="578" cy="62" r="1.3" fill="#FFF8E0" />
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
                  r={22 + recs.length * 5}
                  fill="url(#warmGlow)"
                  style={{ animation: `glowPulse ${4 + (i % 3)}s ease-in-out ${i * 0.4}s infinite` }}
                />
                {recs.map((entry, k) => {
                  const ox = [0, -9, 9, -13, 13][k % 5];
                  const oy = [0, 6, 6, -4, -4][k % 5];
                  const flashKey = pulse[`s${entry.id}`] ? 'star-flash' : '';
                  return (
                    <g
                      key={entry.id}
                      data-kind="star"
                      onClick={() => { bump(`s${entry.id}`); setPicked(entry); }}
                      className="garden-hit"
                    >
                      <g key={pulse[`s${entry.id}`] ?? 0} className={flashKey}>
                        {pulse[`s${entry.id}`] ? (
                          <circle cx={x + ox} cy={y + oy} r="30" fill="url(#warmGlow)" />
                        ) : null}
                        <Spark
                          x={x + ox}
                          y={y + oy}
                          s={recs.length === 1 ? 13 : 8}
                          fill="#FFE7A8"
                          delay={i * 0.3 + k * 0.15}
                          dur={3.6 + ((i + k) % 3) * 0.4}
                        />
                        <circle cx={x + ox} cy={y + oy} r="2.2" fill="rgba(255,255,255,0.75)" />
                      </g>
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* 远山（带雾光） */}
          <path d="M0 386 C 110 358 220 380 330 366 C 440 354 520 374 630 362 C 740 350 820 372 930 360 C 1030 350 1110 368 1179 356 L1179 694 L0 694 Z" fill="url(#hillFarG)" />
          <path d="M0 386 C 110 358 220 380 330 366 C 440 354 520 374 630 362 C 740 350 820 372 930 360 C 1030 350 1110 368 1179 356 L1179 400 L0 400 Z" fill="rgba(150,150,200,0.10)" />
          <g fill="#2A2A4E" opacity="0.85">
            <circle cx="60" cy="352" r="11" /><circle cx="76" cy="348" r="14" /><circle cx="94" cy="354" r="10" />
            <circle cx="300" cy="344" r="12" /><circle cx="318" cy="340" r="15" /><circle cx="336" cy="346" r="11" />
            <circle cx="640" cy="348" r="12" /><circle cx="658" cy="342" r="15" /><circle cx="676" cy="348" r="11" />
            <circle cx="960" cy="344" r="12" /><circle cx="978" cy="340" r="15" /><circle cx="996" cy="346" r="11" />
            <circle cx="1150" cy="350" r="13" /><circle cx="1166" cy="346" r="15" />
          </g>
          <path d="M0 452 C 120 426 240 444 360 432 C 480 420 560 440 680 430 C 800 420 880 438 1000 428 C 1080 422 1140 432 1179 426 L1179 694 L0 694 Z" fill="url(#hillMidG)" />
          <path d="M0 536 C 130 512 260 528 390 514 C 520 502 600 522 730 512 C 850 504 930 520 1060 510 C 1120 506 1150 510 1179 508 L1179 694 L0 694 Z" fill="url(#hillNearG)" />

          {/* 近景草地 */}
          <rect x="0" y="600" width={W} height="94" fill="url(#groundG)" />
          <ellipse cx="600" cy="640" rx="560" ry="70" fill="url(#groundLight)" />
          {/* 草纹理 */}
          {Array.from({ length: 170 }, (_, i) => {
            const gx = ((i * 137) % 1150) + 14;
            const gy = 600 + ((i * 53) % 88);
            const sc = 0.7 + ((i * 7) % 5) * 0.12;
            return (
              <path
                key={i}
                d={`M${gx} ${gy} c -1 -${6 * sc} -3 -${9 * sc} -2 -${13 * sc} M${gx} ${gy} c 1 -${7 * sc} 3 -${10 * sc} 2 -${14 * sc} M${gx} ${gy} c 2 -${4 * sc} 4 -${6 * sc} 5 -${10 * sc}`}
                stroke="#2E5238"
                strokeWidth={1.2 * sc}
                fill="none"
                strokeLinecap="round"
                opacity="0.5"
              />
            );
          })}

          {/* 池塘 */}
          <ellipse cx="720" cy="600" rx="80" ry="25" fill="url(#pondG)" />
          <ellipse cx="720" cy="596" rx="60" ry="13" fill="rgba(120,170,210,0.14)" />
          <ellipse cx="716" cy="594" rx="22" ry="5" fill="rgba(255,240,200,0.16)" />
          {[[688, 594], [730, 602], [756, 590], [706, 606]].map(([px, py], i) => (
            <path key={i} d={`M${px} ${py} q5 -2 10 0`} stroke="#C9E0F2" strokeWidth="1.1" fill="none" opacity="0.45" strokeLinecap="round" style={{ animation: `glowPulse ${5 + i}s ease-in-out ${i * 0.7}s infinite` }} />
          ))}
          <Bridge x={790} y={590} />

          {/* 小路 */}
          <path d="M120 694 C 260 664 380 672 520 652 C 660 632 760 616 860 596 C 940 580 990 560 1020 552" stroke="rgba(90,78,70,0.5)" strokeWidth="26" fill="none" strokeLinecap="round" />
          <path d="M120 694 C 260 664 380 672 520 652 C 660 632 760 616 860 596 C 940 580 990 560 1020 552" stroke="rgba(150,135,120,0.22)" strokeWidth="18" fill="none" strokeLinecap="round" />
          {Array.from({ length: 14 }, (_, i) => {
            const t = i / 13;
            const px = 120 + (1020 - 120) * t;
            const py = 694 - (694 - 552) * t + Math.sin(t * 6) * 8;
            return <ellipse key={i} cx={px} cy={py} rx={2 + (i % 2)} ry={1.2} fill="rgba(200,190,175,0.25)" />;
          })}

          {/* 房子与灯 */}
          <House lit={lightsOn} />
          <Lamp x={936} y={574} lit={lightsOn} />
          <Swing x={1096} y={566} s={1.15} />

          {/* 树：点一下摇一摇 */}
          {([
            { id: 'tree0', x: 130, base: 548, s: 1.7, gold: total >= 100 },
            { id: 'tree1', x: 430, base: 520, s: 0.95, gold: false },
            { id: 'tree2', x: 1136, base: 576, s: 1.45, gold: false },
            ...(hasGroveTree ? [{ id: 'tree3', x: 760, base: 516, s: 0.55, gold: false }] : []),
            ...(hasFarTree ? [{ id: 'tree4', x: 560, base: 500, s: 0.42, gold: false }] : []),
          ] as const).map((t) => (
            <g key={t.id} data-kind="tree" className="garden-hit" onClick={() => bump(t.id)}>
              <g
                key={pulse[t.id] ?? 0}
                className={pulse[t.id] ? 'tree-sway' : ''}
                style={{ transformOrigin: `${t.x}px ${t.base}px` }}
              >
                <Tree x={t.x} base={t.base} s={t.s} gold={t.gold} />
              </g>
            </g>
          ))}

          {/* 花田底光 */}
          <ellipse cx="600" cy="630" rx="540" ry="60" fill="url(#warmGlow)" opacity={meadowGlow} />

          {/* 装饰 */}
          <Mushroom x={176} y={656} s={1.1} />
          <Mushroom x={196} y={662} s={0.8} />
          <Mushroom x={880} y={672} s={0.95} />
          <Stone x={566} y={672} s={1.2} />
          <Stone x={948} y={652} s={0.9} />
          <Stone x={352} y={620} s={0.7} />

          {/* 小动物：点一下会跳 */}
          {[
            ...(hasAnimals ? [{ id: 'fawn', node: <Fawn x={300} y={646} s={1.25} /> }] : []),
            { id: 'rabbit', node: <Rabbit x={470} y={656} s={1.15} /> },
            { id: 'cat', node: <Cat x={1086} y={646} s={1.08} /> },
            { id: 'frog', node: <Frog x={786} y={652} s={1} /> },
            { id: 'snail', node: <Snail x={632} y={684} s={1.05} /> },
            { id: 'bird0', node: <Bird x={470} y={470} s={1} delay={0.4} /> },
            { id: 'bird1', node: <Bird x={760} y={440} s={0.8} delay={2.2} /> },
          ].map((a) => (
            <g
              key={a.id}
              data-kind="animal"
              className="garden-hit"
              onClick={() => moveAnimal(a.id)}
              style={{
                transform: `translateX(${animalPos[a.id] ?? 0}px)`,
                transition: 'transform 0.4s cubic-bezier(.34,1.15,.64,1)',
              }}
            >
              <g key={pulse[a.id] ?? 0} className={pulse[a.id] ? 'animal-hop' : ''}>
                {a.node}
              </g>
            </g>
          ))}
          {BUTTERFLY_POS.slice(0, butterflyCount).map(([bx, by], i) => (
            <Butterfly key={i} x={bx} y={by} delay={i * 1.3} />
          ))}

          {/* 萤火虫 */}
          {[
            { x: 220, y: 586 }, { x: 330, y: 566 }, { x: 430, y: 600 }, { x: 540, y: 572 },
            { x: 640, y: 606 }, { x: 740, y: 574 }, { x: 840, y: 610 }, { x: 940, y: 580 },
            { x: 1040, y: 612 }, { x: 1120, y: 584 }, { x: 120, y: 604 }, { x: 980, y: 540 },
            { x: 60, y: 648 }, { x: 280, y: 600 }, { x: 390, y: 644 }, { x: 600, y: 582 },
            { x: 700, y: 634 }, { x: 900, y: 622 }, { x: 1000, y: 592 }, { x: 1160, y: 622 },
          ].map((f, i) => (
            <g key={i} style={{ animation: `floaty ${5 + (i % 3)}s ease-in-out ${(i % 7) * 0.6}s infinite` }}>
              <circle cx={f.x} cy={f.y} r="9" fill="url(#warmGlow)" opacity="0.55" />
              <circle cx={f.x} cy={f.y} r="1.7" fill="#FFE9A8" />
              <circle cx={f.x} cy={f.y} r="0.7" fill="#FFF8E0" />
            </g>
          ))}

          {/* 写字叶片 */}
          {LEAF_SLOTS.map(([x, y], i) => {
            const recs = slotSlice(writes, i, leafPer);
            if (!recs.length) return null;
            return (
              <g key={`leaf${i}`}>
                {recs.map((entry, k) => {
                  const shakeKey = pulse[`l${entry.id}`];
                  return (
                    <g
                      key={entry.id}
                      data-kind="leaf"
                      onClick={() => { bump(`l${entry.id}`); setPicked(entry); }}
                      className="garden-hit"
                    >
                      <g key={shakeKey ?? 0} className={shakeKey ? 'plant-sway' : ''}>
                        <Leaf x={x + (k - 1) * 9} y={y + (k % 2) * 4} s={1 + (i % 2) * 0.25} />
                      </g>
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* 故事书花朵 */}
          {FLOWER_SLOTS.map(([x, y], i) => {
            const recs = slotSlice(stories, i, flowerPer);
            if (!recs.length) {
              return (
                <g key={`bud${i}`} opacity="0.6">
                  <path d={`M${x - 6} ${y + 2} q3 -6 6 -8 q3 2 6 8`} fill="#23402E" />
                  <path d={`M${x} ${y - 2} q1 -5 0 -8`} stroke="#2E5238" strokeWidth="1.4" fill="none" strokeLinecap="round" />
                  <circle cx={x} cy={y - 11} r="2.2" fill="url(#leafG)" />
                </g>
              );
            }
            return (
              <g key={`flower${i}`}>
                <circle cx={x} cy={y - 18} r={14 + recs.length * 3.6} fill="url(#warmGlow)" opacity={0.24 + recs.length * 0.05} />
                {recs.map((entry, k) => {
                  const [ox, oy] = CLUSTER_OFFSETS[k % CLUSTER_OFFSETS.length];
                  const kind = (i * 3 + k * 2 + SEED[i % SEED.length]) % 6;
                  const color = ['#FF8FA8', '#FFF1A8', '#FF6B8A', '#FFC857', '#C79BFF', '#B5A6FF'][kind];
                  const sway = ((i * 7) % 9) - 4;
                  const isNew = latestStoryId != null && entry.id === latestStoryId;
                  const rare = !!entry.id && entry.id % 17 === 0;
                  const cx = x + ox;
                  const cy = y + oy + sway;
                  const shakeKey = pulse[`f${entry.id}`];
                  return (
                    <g
                      key={entry.id}
                      data-kind="flower"
                      onClick={() => { bump(`f${entry.id}`); setPicked(entry); }}
                      className={`garden-hit ${isNew ? 'flower-new' : ''}`}
                    >
                      {isNew && (
                        <>
                          <circle cx={cx} cy={cy - 34} r="28" fill="url(#warmGlow)" className="new-halo" />
                          {Array.from({ length: 10 }, (_, pi) => (
                            <g key={`p${pi}`} transform={`translate(${cx} ${cy - 34}) rotate(${pi * 36})`}>
                              <path
                                d="M0 0 L2.2 -5 L0 -11 L-2.2 -5 Z"
                                fill={pi % 2 ? '#FFE7A8' : '#FFF1C8'}
                                className="burst-particle"
                                style={{ animationDelay: `${0.4 + pi * 0.07}s` }}
                              />
                            </g>
                          ))}
                        </>
                      )}
                      <g key={shakeKey ?? 0} className={shakeKey ? 'plant-sway' : ''}>
                        <Flower kind={kind} x={cx} y={cy} color={color} s={recs.length === 1 ? 1.78 : 1.22} />
                      </g>
                      {isNew && <Spark x={cx + 16} y={cy - 50} s={4.4} fill="#FFE7A8" dur={2.4} />}
                      {rare && !isNew && <Spark x={cx - 13} y={cy - 42} s={3.2} fill="#FFD98A" dur={3.8} />}
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* 猫头鹰 */}
          <g data-kind="owl" onClick={() => setPicked('owl')} className="garden-hit">
            <circle cx="52" cy="616" r="26" fill="url(#warmGlow)" opacity="0.24" />
            <ellipse cx="52" cy="634" rx="20" ry="6" fill="#050C08" opacity="0.5" />
            <ellipse cx="52" cy="614" rx="14" ry="16" fill="url(#furBrown)" />
            <ellipse cx="52" cy="620" rx="8.5" ry="10.5" fill="#C7A88A" />
            <path d="M41 603 l-3.5 -7 l7 2.5 z" fill="#8A6248" />
            <path d="M63 603 l3.5 -7 l-7 2.5 z" fill="#8A6248" />
            <circle cx="47" cy="609" r="4.4" fill="#FFF4DC" />
            <circle cx="57" cy="609" r="4.4" fill="#FFF4DC" />
            <circle cx="47.5" cy="609.5" r="2.1" fill="#2A211C" />
            <circle cx="57.5" cy="609.5" r="2.1" fill="#2A211C" />
            <circle cx="46.8" cy="608.8" r="0.7" fill="#fff" />
            <circle cx="56.8" cy="608.8" r="0.7" fill="#fff" />
            <path d="M52 614 l-2.5 3 h5 z" fill="#E0A458" />
            <ellipse cx="58" cy="618" rx="4" ry="5" fill="rgba(255,240,220,0.12)" />
          </g>

          {/* 飘落花瓣 */}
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

          {/* 关灯遮罩 */}
          <rect
            width={W}
            height={H}
            fill="#02040E"
            opacity={lightsOn ? 0 : 0.42}
            pointerEvents="none"
            style={{ transition: 'opacity 0.9s ease' }}
          />

          {/* 暗角与雾 */}
          <rect width={W} height={H} fill="url(#vignetteG)" pointerEvents="none" />
          <rect x="0" y="660" width={W} height="34" fill="url(#skyG)" opacity="0.18" pointerEvents="none" />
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
        {storyCount > 0 && (
          <div className="garden-next">
            {nextMilestone
              ? `再读 ${nextMilestone.at - storyCount} 本，${nextMilestone.text}`
              : '花园已经开满了，试试背一首新诗'}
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
