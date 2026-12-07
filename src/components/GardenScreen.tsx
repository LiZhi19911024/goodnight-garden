import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo, useState } from 'react';
import { db, type Entry } from '../db';
import MemoryCard from './MemoryCard';

const STARS: [number, number][] = [
  [22, 58], [58, 38], [94, 84], [130, 32], [168, 68], [204, 46], [242, 86], [278, 34], [318, 62], [354, 100], [376, 42],
  [16, 126], [50, 150], [86, 118], [122, 164], [158, 130], [192, 156], [226, 116], [262, 148], [296, 124], [330, 158], [368, 136],
  [28, 194], [70, 210], [108, 186], [144, 220], [180, 198], [216, 224], [252, 190], [286, 216], [322, 198], [358, 226],
];

const FLOWER_SLOTS: [number, number][] = [
  [104, 606], [140, 606], [176, 606], [212, 606], [248, 606], [284, 606], [320, 606], [356, 606],
  [120, 634], [158, 634], [196, 634], [234, 634], [272, 634], [310, 634], [348, 634],
  [140, 660], [190, 660], [240, 660], [290, 660],
];

const STAR_SLOTS: [number, number][] = [
  [140, 180], [286, 224], [88, 250], [210, 130], [330, 300], [60, 150], [250, 300], [118, 318],
];

const LEAF_SLOTS: [number, number][] = [
  [228, 596], [262, 614], [198, 570], [296, 588], [170, 606], [330, 612],
];

const FLOWER_COLORS = ['#F5B575', '#EA8F7C', '#F7D48E', '#DBA9C6', '#F2A98C'];

const FLOWER_OFFSETS: [number, number][] = [[0, 0], [-7, 2], [7, 2], [-10, 5], [10, 5]];
const STAR_OFFSETS: [number, number][] = [[0, 0], [-7, 5], [7, 5], [-10, -2], [10, -2], [-4, -7], [4, -7], [-13, 7], [13, 7]];
const LEAF_OFFSETS: [number, number][] = [[0, 0], [-8, 3], [8, 3]];

function perSlotFor(total: number, slots: number, maxPerSlot: number) {
  return Math.min(maxPerSlot, Math.max(1, Math.ceil(total / slots)));
}

function slotSlice<T>(list: T[], slot: number, perSlot: number) {
  return list.slice(slot * perSlot, (slot + 1) * perSlot);
}

function Spark({ x, y, s, fill, delay = 0, dur = 3.4 }: { x: number; y: number; s: number; fill: string; delay?: number; dur?: number }) {
  const d = `M${x} ${y - s} L${x + s * 0.26} ${y - s * 0.26} L${x + s} ${y} L${x + s * 0.26} ${y + s * 0.26} L${x} ${y + s} L${x - s * 0.26} ${y + s * 0.26} L${x - s} ${y} L${x - s * 0.26} ${y - s * 0.26} Z`;
  return <path d={d} fill={fill} style={{ animation: `twinkle ${dur}s ease-in-out ${delay}s infinite` }} />;
}

function Bloom({ x, y, color, s = 1 }: { x: number; y: number; color: string; s?: number }) {
  const petals = [0, 72, 144, 216, 288];
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0 C -2 -6 2 -9 0 -14" stroke="#3E5C46" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      {petals.map((a, i) => {
        const r = (a * Math.PI) / 180;
        return <circle key={i} cx={Math.cos(r) * 3.5 * s} cy={-14 + Math.sin(r) * 3.5 * s} r={3.1 * s} fill={color} />;
      })}
      <circle cx="0" cy="-14" r={2 * s} fill="#FFE0A3" />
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
      {gold && <circle cx={x} cy={base - 46 * s} r={30 * s} fill="url(#warmGlow)" opacity="0.3" />}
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

function Butterfly({ x, y, delay = 0 }: { x: number; y: number; delay?: number }) {
  return (
    <g style={{ animation: `floaty 6s ease-in-out ${delay}s infinite` }}>
      <path d={`M${x} ${y} c -7 -7 -13 -2 -8 5 c -4 7 5 9 8 2`} fill="#E8B0C0" opacity="0.85" />
      <path d={`M${x} ${y} c 7 -7 13 -2 8 5 c 4 7 -5 9 -8 2`} fill="#D9A0BE" opacity="0.85" />
      <circle cx={x} cy={y} r="1.4" fill="#5A3A46" />
    </g>
  );
}

function House() {
  return (
    <g>
      <circle cx="310" cy="474" r="34" fill="url(#warmGlow)" opacity="0.45" />
      <rect x="286" y="452" width="50" height="40" rx="3" fill="#2C2440" />
      <path d="M280 454 L311 430 L342 454 Z" fill="#3E3055" />
      <rect x="304" y="466" width="15" height="14" rx="2" fill="#FFD98A" />
      <rect x="324" y="478" width="7" height="14" rx="1.5" fill="#1E1830" />
    </g>
  );
}

function Owl() {
  return (
    <g>
      <ellipse cx="60" cy="632" rx="19" ry="6" fill="#0C171C" />
      <ellipse cx="60" cy="614" rx="14" ry="16" fill="#6B4E3D" />
      <ellipse cx="60" cy="620" rx="8.5" ry="10.5" fill="#C7A88A" />
      <path d="M49 603 l-3.5 -7 l7 2.5 z" fill="#6B4E3D" />
      <path d="M71 603 l3.5 -7 l-7 2.5 z" fill="#6B4E3D" />
      <circle cx="55" cy="609" r="4.4" fill="#FFF4DC" />
      <circle cx="65" cy="609" r="4.4" fill="#FFF4DC" />
      <circle cx="55.5" cy="609.5" r="2.1" fill="#2A211C" />
      <circle cx="65.5" cy="609.5" r="2.1" fill="#2A211C" />
      <path d="M60 614 l-2.5 3 h5 z" fill="#E0A458" />
    </g>
  );
}

export default function GardenScreen() {
  const [picked, setPicked] = useState<Entry | 'owl' | null>(null);

  // 升序取全部：最早的在左，新记录往后长，不覆盖、不截断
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
  const writingCount = useLiveQuery(
    () => db.entries.where('type').equals('writing').count(),
    [],
    0
  );
  // 写字带照片，只取最近一批用于点击，避免一次把全部照片读进内存
  const recentWrites = useLiveQuery(
    () => db.entries.where('type').equals('writing').reverse().limit(18).toArray(),
    [],
    [] as Entry[]
  );
  const total = useLiveQuery(() => db.entries.count(), [], 0);
  const nights = useLiveQuery(
    async () => (await db.entries.orderBy('date').uniqueKeys()) as string[],
    [],
    [] as string[]
  );

  const writes = useMemo(
    () => [...recentWrites].sort((a, b) => a.createdAt - b.createdAt),
    [recentWrites]
  );

  const storyCount = stories.length;
  const poemCount = poems.length;
  const flowerPer = perSlotFor(storyCount, FLOWER_SLOTS.length, FLOWER_OFFSETS.length);
  const starPer = perSlotFor(poemCount, STAR_SLOTS.length, STAR_OFFSETS.length);
  const leafPer = perSlotFor(writingCount, LEAF_SLOTS.length, LEAF_OFFSETS.length);

  const meadowGlow = Math.min(0.32, 0.1 + Math.floor(storyCount / 25) * 0.045);
  const hasButterflies = storyCount >= 40;
  const hasGroveTree = storyCount >= 80;
  const hasFarTree = storyCount >= 160;

  return (
    <div className="garden">
      <svg viewBox="0 0 393 694" preserveAspectRatio="xMidYMax slice" className="garden-svg">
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
          <radialGradient id="moonGlow">
            <stop offset="0%" stopColor="#FFF1C9" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FFF1C9" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="warmGlow">
            <stop offset="0%" stopColor="#FFD98A" stopOpacity="0.66" />
            <stop offset="100%" stopColor="#FFD98A" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="vignette" gradientUnits="userSpaceOnUse" cx="196" cy="380" r="440">
            <stop offset="55%" stopColor="#000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000" stopOpacity="0.34" />
          </radialGradient>
        </defs>

        <rect width="393" height="694" fill="url(#skyG)" />
        <circle cx="312" cy="100" r="86" fill="url(#moonGlow)" />
        <circle cx="312" cy="100" r="23" fill="#FFF3D0" />
        <circle cx="303" cy="93" r="6" fill="#F0DFAE" opacity="0.5" />
        <circle cx="320" cy="108" r="4" fill="#F0DFAE" opacity="0.4" />

        {STARS.map(([x, y], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={0.7 + (i % 4) * 0.3}
            fill="#FFF3D0"
            opacity={0.35 + (i % 5) * 0.13}
            style={{ animation: `twinkle ${2.4 + (i % 5) * 0.55}s ease-in-out ${(i % 7) * 0.21}s infinite` }}
          />
        ))}

        {STAR_SLOTS.map(([x, y], i) => {
          const recs = slotSlice(poems, i, starPer);
          if (!recs.length) return null;
          return (
            <g key={`star${i}`}>
              <circle
                cx={x}
                cy={y}
                r={22 + recs.length * 4}
                fill="url(#warmGlow)"
                style={{ animation: `glowPulse ${4 + (i % 3)}s ease-in-out ${i * 0.4}s infinite` }}
              />
              {recs.map((entry, k) => {
                const [dx, dy] = STAR_OFFSETS[k % STAR_OFFSETS.length];
                return (
                  <g key={entry.id} data-kind="star" onClick={() => setPicked(entry)} className="garden-hit">
                    <Spark
                      x={x + dx}
                      y={y + dy}
                      s={recs.length === 1 ? 12 : 8}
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

        <path d="M0 386 C 70 362 140 380 210 366 C 270 354 330 372 393 358 L393 694 L0 694 Z" fill="url(#hillFar)" />
        <g fill="#232344" opacity="0.9">
          <circle cx="46" cy="352" r="11" /><circle cx="60" cy="348" r="14" /><circle cx="76" cy="354" r="10" />
          <circle cx="182" cy="344" r="12" /><circle cx="198" cy="340" r="15" /><circle cx="214" cy="346" r="11" />
          <circle cx="352" cy="348" r="13" /><circle cx="368" cy="344" r="15" />
        </g>
        <path d="M0 452 C 80 426 160 444 236 432 C 300 422 350 436 393 426 L393 694 L0 694 Z" fill="url(#hillMid)" />
        <path d="M0 536 C 90 512 180 528 270 514 C 330 506 365 512 393 508 L393 694 L0 694 Z" fill="url(#hillNear)" />

        <House />
        <Tree x={76} base={528} s={1.5} gold={total >= 100} />
        <Tree x={352} base={556} s={0.95} />
        {hasGroveTree && <Tree x={252} base={498} s={0.5} />}
        {hasFarTree && <Tree x={330} base={508} s={0.38} />}

        <path d="M206 694 C 196 650 218 616 242 590 C 262 568 272 540 278 512" stroke="#6C6480" strokeWidth="18" fill="none" opacity="0.18" strokeLinecap="round" />
        <path d="M206 694 C 196 650 218 616 242 590 C 262 568 272 540 278 512" stroke="#B6A6BC" strokeWidth="3.5" fill="none" opacity="0.2" strokeLinecap="round" strokeDasharray="5 13" />
        <ellipse cx="286" cy="500" rx="60" ry="26" fill="url(#warmGlow)" opacity="0.22" />

        {[{ x: 170, y: 560 }, { x: 252, y: 596 }, { x: 330, y: 566 }, { x: 104, y: 578 }].map((f, i) => (
          <g key={i} style={{ animation: `floaty ${5 + i}s ease-in-out ${i * 0.8}s infinite` }}>
            <circle cx={f.x} cy={f.y} r="9" fill="url(#warmGlow)" opacity="0.6" />
            <circle cx={f.x} cy={f.y} r="1.8" fill="#FFE9A8" />
          </g>
        ))}

        {hasButterflies && <Butterfly x={176} y={576} delay={0.6} />}
        {hasButterflies && <Butterfly x={312} y={602} delay={2.4} />}

        {/* 花田底光：故事书越多，地面越亮 */}
        <ellipse cx="230" cy="628" rx="150" ry="46" fill="url(#warmGlow)" opacity={meadowGlow} />

        {LEAF_SLOTS.map(([x, y], i) => {
          const recs = slotSlice(writes, i, leafPer);
          if (!recs.length) return null;
          return (
            <g key={`leaf${i}`}>
              {recs.map((entry, k) => {
                const [dx, dy] = LEAF_OFFSETS[k % LEAF_OFFSETS.length];
                return (
                  <g key={entry.id} data-kind="leaf" onClick={() => setPicked(entry)} className="garden-hit">
                    <Leaf x={x + dx} y={y + dy} s={1 + (i % 2) * 0.25} />
                  </g>
                );
              })}
            </g>
          );
        })}

        {FLOWER_SLOTS.map(([x, y], i) => {
          const recs = slotSlice(stories, i, flowerPer);
          if (!recs.length) return null;
          return (
            <g key={`flower${i}`}>
              <circle cx={x} cy={y - 14} r={12 + recs.length * 3} fill="url(#warmGlow)" opacity={0.26 + recs.length * 0.04} />
              {recs.map((entry, k) => {
                const [dx, dy] = FLOWER_OFFSETS[k % FLOWER_OFFSETS.length];
                const color = FLOWER_COLORS[(i * 3 + k) % FLOWER_COLORS.length];
                return (
                  <g key={entry.id} data-kind="flower" onClick={() => setPicked(entry)} className="garden-hit">
                    <Bloom x={x + dx} y={y + dy} color={color} s={recs.length === 1 ? 1.36 : 1.02} />
                  </g>
                );
              })}
            </g>
          );
        })}

        <g data-kind="owl" onClick={() => setPicked('owl')} className="garden-hit">
          <circle cx="52" cy="616" r="26" fill="url(#warmGlow)" opacity="0.24" />
          <Owl />
        </g>

        <rect width="393" height="694" fill="url(#vignette)" pointerEvents="none" />
      </svg>

      <div className="garden-head">
        <div className="garden-title">晚安花园</div>
        <div className="garden-caption">
          {nights.length > 0 ? `已经亮起了 ${nights.length} 个夜晚 · 点点它们` : '今天读的书，会在这里开出一朵花'}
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
