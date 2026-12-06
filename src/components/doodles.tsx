type Props = { size?: number; className?: string };

/* 月亮 + 猫头鹰：记录页右上角的小插画 */
export function MoonOwl({ size = 90, className }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <mask id="moonMask">
          <rect width="100" height="100" fill="#fff" />
          <circle cx="66" cy="26" r="31" fill="#000" />
        </mask>
      </defs>
      <path d="M86 12 C87 18 89 20 95 21 C89 22 87 24 86 30 C85 24 83 22 77 21 C83 20 85 18 86 12 Z" fill="#FFE2EC" />
      <circle cx="16" cy="18" r="1.9" fill="#FFE2EC" />
      <circle cx="92" cy="52" r="1.7" fill="#FFE2EC" opacity=".8" />
      <path d="M14 40 C14.7 44 16 45.3 20 46 C16 46.7 14.7 48 14 52 C13.3 48 12 46.7 8 46 C12 45.3 13.3 44 14 40 Z" fill="#FFE2EC" opacity=".75" />
      <g mask="url(#moonMask)">
        <circle cx="42" cy="46" r="33" fill="#FFE2EC" stroke="#E08E9E" strokeWidth="2.4" />
      </g>
      <path d="M17 49 q 3.2 3.2 6.4 0" stroke="#C06A80" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M29 54 q 3.2 3.2 6.4 0" stroke="#C06A80" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M22 60 q 4 3.4 8 0" stroke="#C06A80" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <circle cx="15" cy="57" r="2.8" fill="#F2A0B0" opacity=".7" />
      <g transform="translate(56 74)">
        <rect x="0" y="8" width="34" height="9" rx="2.5" fill="#C9A8D8" stroke="#8E6BA8" strokeWidth="1.8" />
        <rect x="3" y="17" width="30" height="8" rx="2.5" fill="#F2A0B0" stroke="#C4667E" strokeWidth="1.8" />
        <ellipse cx="17" cy="2" rx="9" ry="10" fill="#8A5A62" stroke="#6B3F4E" strokeWidth="1.6" />
        <ellipse cx="17" cy="4" rx="5.5" ry="6" fill="#D9B0B4" />
        <circle cx="13.5" cy="0" r="3" fill="#FFF6F1" />
        <circle cx="20.5" cy="0" r="3" fill="#FFF6F1" />
        <circle cx="13.5" cy="0" r="1.4" fill="#3A1F26" />
        <circle cx="20.5" cy="0" r="1.4" fill="#3A1F26" />
        <path d="M17 3.5 l-1.6 2 h3.2 z" fill="#E08AA0" />
      </g>
    </svg>
  );
}

/* 三本书叠在一起 */
export function BookStack({ size = 46 }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M36 6 C36.7 9.5 38 10.8 41.5 11.5 C38 12.2 36.7 13.5 36 17 C35.3 13.5 34 12.2 30.5 11.5 C34 10.8 35.3 9.5 36 6 Z" fill="#FFE2EC" />
      <g transform="rotate(-3 24 39)">
        <rect x="7" y="33" width="34" height="9" rx="3" fill="#C9A8D8" stroke="#6E4E8A" strokeWidth="2" />
        <path d="M13 33.5 v8" stroke="#6E4E8A" strokeWidth="1.8" strokeLinecap="round" />
      </g>
      <g transform="rotate(2 24 29)">
        <rect x="10" y="24" width="28" height="9" rx="3" fill="#F2A0B0" stroke="#B06A7E" strokeWidth="2" />
        <path d="M16 24.5 v8" stroke="#B06A7E" strokeWidth="1.8" strokeLinecap="round" />
      </g>
      <g transform="rotate(-2 24 20)">
        <rect x="15" y="16" width="21" height="8" rx="2.5" fill="#F2A0B4" stroke="#C06A80" strokeWidth="2" />
        <path d="M20.5 16.5 v7" stroke="#C06A80" strokeWidth="1.7" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/* 展开的诗卷 */
export function PoemScroll({ size = 46 }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect x="9" y="12" width="30" height="24" rx="3" fill="#FFF4F3" stroke="#C99AAA" strokeWidth="2" />
      <ellipse cx="24" cy="10.5" rx="15" ry="4.5" fill="#F6DEE4" stroke="#C99AAA" strokeWidth="2" />
      <ellipse cx="24" cy="37.5" rx="15" ry="4.5" fill="#F6DEE4" stroke="#C99AAA" strokeWidth="2" />
      <path d="M30 17 a 6.5 6.5 0 1 0 0 11 a 5 5 0 1 1 0 -11" fill="#FFE2EC" stroke="#D98AA2" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M13 32 C 17 30 20 33.5 24 31.5" stroke="#C99AAA" strokeWidth="1.9" fill="none" strokeLinecap="round" />
      <path d="M13 27 C 16 25.5 19 28 21.5 26.5" stroke="#C99AAA" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".7" />
    </svg>
  );
}

/* 纸 + 铅笔 */
export function PencilPaper({ size = 46 }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <g transform="rotate(-3 18 24)">
        <rect x="5" y="8" width="25" height="32" rx="3" fill="#FFF9F7" stroke="#D9BCC8" strokeWidth="2" />
        <path d="M11 16 h13 M11 21.5 h13 M11 27 h8" stroke="#D9BCC8" strokeWidth="1.9" strokeLinecap="round" />
      </g>
      <g transform="rotate(34 33 27)">
        <rect x="30" y="7" width="7" height="22" rx="1.5" fill="#F2A0B0" stroke="#B06A7E" strokeWidth="1.8" />
        <path d="M30 29 l3.5 6.5 l3.5 -6.5 z" fill="#F6DFE4" stroke="#B06A7E" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M31.8 33.2 l1.7 2.9 l1.7 -2.9 z" fill="#5F424E" />
        <rect x="30" y="4.5" width="7" height="4" rx="1.6" fill="#F2A0B4" stroke="#C06A80" strokeWidth="1.6" />
      </g>
      <path d="M36 38 C37 40.4 38 41.4 40.4 42 C38 42.6 37 43.6 36 46 C35 43.6 34 42.6 31.6 42 C34 41.4 35 40.4 36 38 Z" fill="#FFE2EC" />
    </svg>
  );
}

/* 手绘波浪线，用来给标题划线 */
export function Scribble({ width = 96, color = '#E08A9C' }: { width?: number; color?: string }) {
  return (
    <svg width={width} height="7" viewBox="0 0 96 7" aria-hidden="true">
      <path d="M2 4.5 C 18 1.5 34 6 50 3.5 C 66 1.5 80 5.5 94 2.8" stroke={color} strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/* 奖励页的小星星 */
export function StarCluster({ size = 62 }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M26 8 C27.5 16 30.5 19 38 20.5 C30.5 22 27.5 25 26 33 C24.5 25 21.5 22 14 20.5 C21.5 19 24.5 16 26 8 Z" fill="#FFE2EC" stroke="#D98AA2" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M45 24 C46 29 48 31 53 32 C48 33 46 35 45 40 C44 35 42 33 37 32 C42 31 44 29 45 24 Z" fill="#F9E6EA" stroke="#D98AA2" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M43 46 C43.7 49 45 50.3 48 51 C45 51.7 43.7 53 43 56 C42.3 53 41 51.7 38 51 C41 50.3 42.3 49 43 46 Z" fill="#FFE2EC" opacity=".8" />
      <circle cx="14" cy="42" r="2" fill="#E08A9C" opacity=".6" />
      <circle cx="53" cy="12" r="1.8" fill="#E08A9C" opacity=".5" />
    </svg>
  );
}
