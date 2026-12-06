type ArtProps = { size?: number };

/* 12 个手绘贴纸形象，同一套线条和表情 */
const INK = '#5A4048';

function Bear({ size = 38 }: ArtProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="14" cy="15" r="6" fill="#E3B08A" stroke={INK} strokeWidth="2" />
      <circle cx="34" cy="15" r="6" fill="#E3B08A" stroke={INK} strokeWidth="2" />
      <circle cx="14" cy="15" r="2.6" fill="#F6D8BC" />
      <circle cx="34" cy="15" r="2.6" fill="#F6D8BC" />
      <circle cx="24" cy="26" r="15" fill="#E3B08A" stroke={INK} strokeWidth="2" />
      <ellipse cx="24" cy="30" rx="7.5" ry="5.5" fill="#F6D8BC" />
      <circle cx="18.5" cy="23.5" r="1.7" fill="#3A2A2E" />
      <circle cx="29.5" cy="23.5" r="1.7" fill="#3A2A2E" />
      <ellipse cx="24" cy="28" rx="2" ry="1.5" fill={INK} />
      <path d="M21 31.2 q3 2.6 6 0" stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function Rabbit({ size = 38 }: ArtProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <ellipse cx="17" cy="13" rx="4.2" ry="10" transform="rotate(-8 17 13)" fill="#F6EDE9" stroke={INK} strokeWidth="2" />
      <ellipse cx="31" cy="13" rx="4.2" ry="10" transform="rotate(8 31 13)" fill="#F6EDE9" stroke={INK} strokeWidth="2" />
      <ellipse cx="17" cy="13" rx="1.6" ry="6" fill="#F2C4CE" transform="rotate(-8 17 13)" />
      <ellipse cx="31" cy="13" rx="1.6" ry="6" fill="#F2C4CE" transform="rotate(8 31 13)" />
      <circle cx="24" cy="30" r="13" fill="#F6EDE9" stroke={INK} strokeWidth="2" />
      <circle cx="19" cy="28" r="1.6" fill="#3A2A2E" />
      <circle cx="29" cy="28" r="1.6" fill="#3A2A2E" />
      <path d="M22.6 31 l1.4 1.6 l1.4 -1.6 z" fill="#E58A9C" />
      <path d="M22 34.4 q2 1.8 4 0" stroke={INK} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M11 30 l5 1 M11 33 l5 -1 M37 30 l-5 1 M37 33 l-5 -1" stroke={INK} strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function Cat({ size = 38 }: ArtProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M11 17 L12.5 6 L21 11.5 Z" fill="#F3D3B6" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M37 17 L35.5 6 L27 11.5 Z" fill="#F3D3B6" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <circle cx="24" cy="27" r="14" fill="#F3D3B6" stroke={INK} strokeWidth="2" />
      <circle cx="19" cy="25" r="1.7" fill="#3A2A2E" />
      <circle cx="29" cy="25" r="1.7" fill="#3A2A2E" />
      <path d="M23 28.6 l1 1.2 l1 -1.2 z" fill="#E58A9C" />
      <path d="M21.5 31 q2.5 2 5 0" stroke={INK} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M9 26 l6 1.5 M9 30 l6 -1 M39 26 l-6 1.5 M39 30 l-6 -1" stroke={INK} strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function Fish({ size = 38 }: ArtProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M34 24 L44 16 L44 32 Z" fill="#F2A0B4" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <ellipse cx="21" cy="24" rx="15" ry="11" fill="#F2A0B4" stroke={INK} strokeWidth="2" />
      <path d="M18 13 q6 -6 12 0" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <circle cx="15" cy="21" r="1.8" fill="#3A2A2E" />
      <path d="M11 26 q3 2.4 6 0" stroke={INK} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <circle cx="8" cy="15" r="2.4" fill="#CFE0EE" stroke={INK} strokeWidth="1.4" />
      <circle cx="4.5" cy="9" r="1.4" fill="#CFE0EE" stroke={INK} strokeWidth="1.2" />
    </svg>
  );
}

function Rocket({ size = 38 }: ArtProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 4 C31 11 33 20 33 29 H15 C15 20 17 11 24 4 Z" fill="#E9D8F0" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <circle cx="24" cy="18" r="4.6" fill="#BFD8EE" stroke={INK} strokeWidth="1.8" />
      <circle cx="22.6" cy="17.4" r="1" fill="#3A2A2E" />
      <circle cx="25.4" cy="17.4" r="1" fill="#3A2A2E" />
      <path d="M15 24 L9 35 L15 32.5 Z" fill="#F2A0B4" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M33 24 L39 35 L33 32.5 Z" fill="#F2A0B4" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M20 29 h8 v3 q-4 6 -8 0 z" fill="#F5C98E" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="38" cy="12" r="1.4" fill="#F5C98E" />
      <circle cx="9" cy="16" r="1.2" fill="#F5C98E" />
    </svg>
  );
}

function Rainbow({ size = 38 }: ArtProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M8 35 a16 16 0 0 1 32 0" stroke="#F29AA6" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M12.5 35 a11.5 11.5 0 0 1 23 0" stroke="#F5C98E" strokeWidth="4.6" fill="none" strokeLinecap="round" />
      <path d="M17 35 a7 7 0 0 1 14 0" stroke="#A8D0A0" strokeWidth="4.2" fill="none" strokeLinecap="round" />
      <circle cx="7" cy="36" r="4.4" fill="#EAF2FA" stroke={INK} strokeWidth="1.6" />
      <circle cx="13" cy="38" r="3.4" fill="#EAF2FA" stroke={INK} strokeWidth="1.6" />
      <circle cx="41" cy="36" r="4.4" fill="#EAF2FA" stroke={INK} strokeWidth="1.6" />
      <circle cx="35" cy="38" r="3.4" fill="#EAF2FA" stroke={INK} strokeWidth="1.6" />
    </svg>
  );
}

function Cloud({ size = 38 }: ArtProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M13 34 a7 7 0 0 1 0.8 -13.8 a9 9 0 0 1 17 -0.6 a7 7 0 0 1 4.2 14.4 z" fill="#EAF2FA" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M20 25 q2 2 4 0" stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M28 25 q2 2 4 0" stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M23 28.4 q2.6 2 5 0" stroke={INK} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <circle cx="17" cy="28" r="2" fill="#F2C4CE" opacity=".8" />
      <circle cx="34" cy="28" r="2" fill="#F2C4CE" opacity=".8" />
    </svg>
  );
}

function Moon({ size = 38 }: ArtProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="16" fill="#FFE9B8" stroke={INK} strokeWidth="2" />
      <circle cx="17.5" cy="18" r="2.6" fill="#F7D98E" />
      <circle cx="31" cy="30" r="2" fill="#F7D98E" />
      <path d="M17 23 q2.4 2.2 4.8 0" stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M26 23 q2.4 2.2 4.8 0" stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M21 28 q3 2.6 6 0" stroke={INK} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <circle cx="14" cy="27" r="2" fill="#F2C4CE" opacity=".8" />
      <circle cx="34" cy="27" r="2" fill="#F2C4CE" opacity=".8" />
    </svg>
  );
}

function Star({ size = 38 }: ArtProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 5 l4.6 11 L40 17.4 l-8.4 7.8 L34 37.6 L24 31.8 l-10 5.8 l2.4 -12.4 L8 17.4 l11.4 -1.4 z" fill="#FFD98A" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <circle cx="21" cy="22" r="1.5" fill="#3A2A2E" />
      <circle cx="27" cy="22" r="1.5" fill="#3A2A2E" />
      <path d="M22.4 25.4 q1.6 1.6 3.2 0" stroke="#3A2A2E" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function Flower({ size = 38 }: ArtProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 30 C 22 38 24 41 23 44" stroke="#5F8A5C" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M24 38 c -6 -1 -9 -5 -7 -9 c 5 0 8 3 7 9 z" fill="#7FA975" stroke="#4E7350" strokeWidth="1.4" />
      <circle cx="24" cy="9" r="6.2" fill="#F29AA6" stroke={INK} strokeWidth="1.8" />
      <circle cx="33" cy="15" r="6.2" fill="#F5C98E" stroke={INK} strokeWidth="1.8" />
      <circle cx="30" cy="24" r="6.2" fill="#F29AA6" stroke={INK} strokeWidth="1.8" />
      <circle cx="18" cy="24" r="6.2" fill="#F5C98E" stroke={INK} strokeWidth="1.8" />
      <circle cx="15" cy="15" r="6.2" fill="#F29AA6" stroke={INK} strokeWidth="1.8" />
      <circle cx="24" cy="17.5" r="6.4" fill="#FFE0A3" stroke={INK} strokeWidth="1.8" />
      <circle cx="22" cy="16.5" r="1.3" fill="#3A2A2E" />
      <circle cx="26" cy="16.5" r="1.3" fill="#3A2A2E" />
      <path d="M22.8 19.2 q1.2 1.2 2.4 0" stroke="#3A2A2E" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function Tree({ size = 38 }: ArtProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect x="21.5" y="30" width="5" height="13" rx="2" fill="#A87B5E" stroke={INK} strokeWidth="1.6" />
      <circle cx="24" cy="17" r="11" fill="#7FA975" stroke={INK} strokeWidth="2" />
      <circle cx="15" cy="23" r="8" fill="#6C9A68" stroke={INK} strokeWidth="2" />
      <circle cx="33" cy="23" r="8" fill="#8FB48A" stroke={INK} strokeWidth="2" />
      <circle cx="19" cy="15" r="2" fill="#E8708C" />
      <circle cx="29" cy="21" r="2" fill="#E8708C" />
      <circle cx="24" cy="12" r="1.8" fill="#E8708C" />
      <path d="M14 40 q10 4 20 0" stroke={INK} strokeWidth="1.2" fill="none" opacity=".25" strokeLinecap="round" />
    </svg>
  );
}

function Pencil({ size = 38 }: ArtProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <g transform="rotate(38 24 24)">
        <rect x="20" y="4" width="9" height="26" rx="2" fill="#F4C77A" stroke={INK} strokeWidth="1.8" />
        <path d="M20 30 l4.5 8 l4.5 -8 z" fill="#F6E6C8" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M22.8 34.4 l1.7 3.6 l1.7 -3.6 z" fill="#3A2A2E" />
        <rect x="20" y="1.5" width="9" height="4" rx="1.6" fill="#F2A0B4" stroke={INK} strokeWidth="1.6" />
        <circle cx="23" cy="13" r="1.2" fill="#3A2A2E" />
        <circle cx="26.6" cy="13" r="1.2" fill="#3A2A2E" />
        <path d="M23.2 16 q1.6 1.4 3.2 0" stroke="#3A2A2E" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      </g>
      <path d="M37 34 c .9 3 2 4.1 5 5 c -3 .9 -4.1 2 -5 5 c -.9 -3 -2 -4.1 -5 -5 c 3 -.9 4.1 -2 5 -5 z" fill="#FFD98A" />
    </svg>
  );
}

const ARTS = [Bear, Rabbit, Cat, Fish, Rocket, Rainbow, Cloud, Moon, Star, Flower, Tree, Pencil];

export function StickerArt({ index, size = 38 }: { index: number; size?: number }) {
  const Art = ARTS[Math.abs(index) % ARTS.length];
  return <Art size={size} />;
}
