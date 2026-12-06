type IconProps = { size?: number; color?: string };

export function BookIcon({ size = 24, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 5.5A1.5 1.5 0 015.5 4H11v16H5.5A1.5 1.5 0 014 18.5v-13z" />
      <path d="M20 5.5A1.5 1.5 0 0018.5 4H13v16h5.5A1.5 1.5 0 0020 18.5v-13z" />
    </svg>
  );
}

export function StarIcon({ size = 24, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3.2l2.5 5.6 6.1.6-4.6 4.1 1.3 6-5.3-3.1-5.3 3.1 1.3-6L3.4 9.4l6.1-.6L12 3.2z" />
    </svg>
  );
}

export function PencilIcon({ size = 24, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 19.5l1-4.2L16.3 4.5a2.1 2.1 0 013 3L8.5 18.3l-4 1.2z" />
      <path d="M14.8 6l3 3" />
    </svg>
  );
}

export function CameraIcon({ size = 26, color = '#A88A96' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="7" width="18" height="13" rx="3" />
      <path d="M8.5 7l1.3-2.4h4.4L15.5 7" />
      <circle cx="12" cy="13.4" r="3.4" />
    </svg>
  );
}

export function FlowerIcon({ size = 22, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="9" r="2.4" />
      <path d="M12 6.6V4.2M14.1 7.9l1.7-1.7M14.4 9l2.4-.6M14.1 10.1l1.7 1.7M12 11.4v1.2M9.9 10.1l-1.7 1.7M9.6 9l-2.4-.6M9.9 7.9L8.2 6.2" />
      <path d="M12 12.6c0 3.4-1.6 5.4-3.2 7.4M12 12.6c0 3.4 1.6 5.4 3.2 7.4" />
    </svg>
  );
}

export function LeafIcon({ size = 24, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 19c0-7 4.5-12 14-12 0 9-4.6 13-14 12z" />
      <path d="M5 19c3-4 6.5-7 11-9" />
    </svg>
  );
}

export function TabIcon({ id, color, active }: { id: string; color: string; active: boolean }) {
  const sw = active ? 2 : 1.7;
  if (id === 'record') {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
        <path d="M7.1 5.3 C7.3 4.5 7.9 4 8.7 4 H17.2 C18.1 4 18.8 4.7 18.8 5.6 V18.3 C18.8 19.2 18.1 19.9 17.2 19.9 H8.7 C7.9 19.9 7.2 19.2 7.1 18.4 Z" />
        <path d="M4.6 6.5 V17.5" />
        <path d="M10.3 9.4 C10.3 8.2 11.5 7.5 12.5 8.2 C13.5 7.5 14.7 8.2 14.7 9.4 C14.7 10.8 12.5 12.3 12.5 12.3 C12.5 12.3 10.3 10.8 10.3 9.4 Z" stroke="none" fill={color} opacity={active ? 0.85 : 0.5} />
        <path d="M10.1 14.8 h5.8 M10.1 17.2 h3.6" opacity=".7" />
      </svg>
    );
  }
  if (id === 'review') {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 6.2 H17.2 C18.1 6.2 18.8 6.9 18.8 7.8 V17.4 C18.8 18.3 18.1 19 17.2 19 H6.8 C5.9 19 5.2 18.3 5.2 17.4 V7.8 C5.2 6.9 5.9 6.2 6.6 6.2 Z" />
        <path d="M8.3 3.7 V7.1 M15.7 3.7 V7.1" />
        <path d="M5.3 10.6 H18.7" />
        <path d="M9.2 14.2 q 2.6 2.6 5.2 0.1" />
      </svg>
    );
  }
  if (id === 'reward') {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
        <path d="M11.5 3.4 C12.6 7.1 14.2 8.6 17.9 9.6 C14.2 10.6 12.6 12.1 11.5 15.8 C10.4 12.1 8.8 10.6 5.1 9.6 C8.8 8.6 10.4 7.1 11.5 3.4 Z" />
        <path d="M18.3 15.3 C18.9 17.1 19.5 17.7 21.3 18.2 C19.5 18.7 18.9 19.3 18.3 21.1 C17.7 19.3 17.1 18.7 15.3 18.2 C17.1 17.7 17.7 17.1 18.3 15.3 Z" opacity=".75" />
      </svg>
    );
  }
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="5.7" r="2.9" />
      <circle cx="17.8" cy="8.7" r="2.8" />
      <circle cx="16.4" cy="15.3" r="2.8" />
      <circle cx="7.6" cy="15.4" r="2.8" />
      <circle cx="6.2" cy="8.8" r="2.8" />
      <circle cx="12" cy="10.7" r="2.1" fill={color} stroke="none" opacity=".55" />
      <path d="M12 18.2 C 12 20 11.2 21 11.6 22.5" />
    </svg>
  );
}
