import type { ReactNode } from 'react';

export function Sheet({
  title,
  sub,
  onClose,
  footer,
  children,
}: {
  title: string;
  sub: string;
  onClose: () => void;
  footer: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="sheet-wrap">
      <div className="sheet-backdrop" onClick={onClose} />
      <div className="sheet">
        <div className="sheet-grabber" />
        <div className="sheet-title">{title}</div>
        <div className="sheet-sub">{sub}</div>
        {children}
        {footer}
      </div>
    </div>
  );
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button className="primary-btn" onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}
