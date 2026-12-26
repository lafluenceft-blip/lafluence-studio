import type { MouseEventHandler } from 'react';

interface WordmarkProps {
  /** When set, the wordmark renders as a link. Use `/` to point home. */
  readonly href?: string;
  /** Bypasses the link nav (e.g., to use react-router-dom programmatically). */
  readonly onClick?: MouseEventHandler<HTMLAnchorElement>;
  /** `sm` for compact bars, `md` (default) for shells, `lg` for splash / hero. */
  readonly size?: 'sm' | 'md' | 'lg';
  /** Drives the dot blink — the app's "I'm working" signature. */
  readonly working?: boolean;
  readonly className?: string;
}

const SIZE_CONFIG: Record<NonNullable<WordmarkProps['size']>, { icon: string; brand: string; sub: string; gap: string }> = {
  sm: { icon: 'w-6 h-6 rounded-[6px]', brand: 'text-[12px] tracking-[0.12em]', sub: 'text-[8.5px] tracking-[0.15em]', gap: 'gap-2' },
  md: { icon: 'w-7 h-7 rounded-[7px]', brand: 'text-[13.5px] tracking-[0.13em]', sub: 'text-[9.5px] tracking-[0.16em]', gap: 'gap-2.5' },
  lg: { icon: 'w-9 h-9 rounded-[9px]', brand: 'text-[16px] tracking-[0.14em]', sub: 'text-[10px] tracking-[0.18em]', gap: 'gap-3' },
};

const BASE = 'inline-flex items-center font-sans select-none';

/**
 * The single brand mark for LAFLUENCE VIDEO STUDIO.
 * Renders the official LAFLUENCE logo mark preserving its exact 1:1
 * proportions alongside the `LAFLUENCE` wordmark and `VIDEO STUDIO`
 * label. Pass `working` to blink the accent indicator dot while the
 * app is transcribing, saving, or exporting.
 */
export function Wordmark({ href, onClick, size = 'md', working = false, className = '' }: WordmarkProps) {
  const cfg = SIZE_CONFIG[size];
  const isLink = href !== undefined;

  const hoverShift = isLink
    ? ' group-hover:text-accent-hover group-focus-visible:text-accent-hover'
    : '';

  const content = (
    <>
      <img
        src="/lafluence-mark.png"
        alt=""
        aria-hidden="true"
        className={`${cfg.icon} shrink-0 bg-black object-contain shadow-sm ring-1 ring-accent/25`}
      />
      <span className="inline-flex flex-col leading-[1.06]">
        <span className={`${cfg.brand} font-bold text-fg-primary whitespace-nowrap`}>
          LAFLUENCE
        </span>
        <span className={`${cfg.sub} inline-flex items-center gap-1 font-semibold text-accent whitespace-nowrap transition-colors duration-quick ease-standard${hoverShift}`}>
          <span>VIDEO STUDIO</span>
          <span
            className={`inline-block w-1.5 h-1.5 rounded-full bg-accent transition-colors duration-quick ease-standard${working ? ' animate-dot-blink' : ''}`}
            aria-hidden="true"
          />
        </span>
      </span>
    </>
  );

  if (isLink) {
    return (
      <a
        href={href}
        onClick={onClick}
        className={`${BASE} group ${cfg.gap} focus-visible:outline-none ${className}`}
        aria-label="LAFLUENCE VIDEO STUDIO — home"
      >
        {content}
      </a>
    );
  }

  return (
    <span className={`${BASE} ${cfg.gap} ${className}`} aria-label="LAFLUENCE VIDEO STUDIO">
      {content}
    </span>
  );
}
