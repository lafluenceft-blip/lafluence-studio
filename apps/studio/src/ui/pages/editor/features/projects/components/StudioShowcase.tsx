import {
  ArrowRight,
  Captions,
  Film,
  Lock,
  Play,
  Scissors,
  Sparkles,
  Upload,
  Wand2,
} from 'lucide-react';
import type { ReactNode } from 'react';

interface QuickPillar {
  readonly icon: ReactNode;
  readonly title: string;
}

const QUICK_PILLARS: readonly QuickPillar[] = [
  { icon: <Lock size={17} strokeWidth={1.75} />, title: '100% Private on Device' },
  { icon: <Captions size={17} strokeWidth={1.75} />, title: '50+ Animated Captions' },
  { icon: <Scissors size={17} strokeWidth={1.75} />, title: 'One-Click Silence Cut' },
  { icon: <Film size={17} strokeWidth={1.75} />, title: 'B-Roll, SFX & HD Export' },
];

interface ShowcaseSample {
  readonly id: string;
  readonly label: string;
  readonly tag: string;
}

const SHOWCASE_SAMPLES: readonly ShowcaseSample[] = [
  { id: 'margo', label: 'Dynamic', tag: 'Word Pop' },
  { id: 'luna', label: 'Editorial', tag: 'Clean Glow' },
  { id: 'cleo', label: 'Viral', tag: 'Bold Highlight' },
  { id: 'hugo', label: 'Modern', tag: 'Studio Pace' },
];

interface StudioHeroProps {
  onNewClick: () => void;
  onImportClick?: () => void;
}

export function StudioHero({ onNewClick, onImportClick }: StudioHeroProps) {
  return (
    <section className="relative overflow-hidden rounded-lg border border-edge-subtle bg-surface-1">
      {/* Soft violet ambient glow behind the visual */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-accent/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-info/10 blur-3xl"
      />

      <div className="relative grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10 px-6 py-8 lg:px-12 lg:py-12">
        {/* Left: Clean Headline + Simple Copy + Pill CTAs (matches lafluence.in) */}
        <div className="lg:col-span-6 flex flex-col items-start gap-5 text-left">
          <span className="inline-flex items-center gap-2 rounded-pill border border-edge-medium bg-surface-0/80 px-3.5 py-1.5 text-2xs font-medium text-fg-secondary shadow-sm">
            <Sparkles size={13} strokeWidth={2} className="text-accent" />
            <span>
              Private <span className="text-fg-faint mx-1">×</span> Captions{' '}
              <span className="text-fg-faint mx-1">×</span> Creativity
            </span>
          </span>

          <h2 className="m-0 text-3xl sm:text-4xl lg:text-[3rem] font-bold tracking-[-0.032em] leading-[1.08] text-fg-primary">
            Turn Raw Videos into{' '}
            <span className="text-accent">Stunning Shorts</span>
          </h2>

          <p className="m-0 text-sm lg:text-base leading-relaxed text-fg-secondary max-w-[46ch]">
            Create animated captions, remove silences, add B-roll &amp; export crisp MP4 right
            in your browser — no watermark, no account, no uploads.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onNewClick}
              className="inline-flex items-center gap-2.5 rounded-pill bg-accent px-6 py-3 text-sm font-semibold text-fg-on-accent shadow-md transition-all duration-quick ease-standard hover:bg-accent-hover cursor-pointer border-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-1"
            >
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white/20">
                <Play size={11} fill="currentColor" strokeWidth={0} />
              </span>
              <span>Start Editing Free</span>
            </button>

            {onImportClick && (
              <button
                type="button"
                onClick={onImportClick}
                className="inline-flex items-center gap-2 rounded-pill border border-edge-medium bg-surface-0/80 px-5 py-3 text-sm font-medium text-fg-primary transition-colors duration-quick ease-standard hover:bg-surface-2 hover:border-edge-strong cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
              >
                <Upload size={14} strokeWidth={1.85} />
                <span>Import Project</span>
                <ArrowRight size={14} strokeWidth={1.85} />
              </button>
            )}
          </div>
        </div>

        {/* Right: Real Live Preview Frame with Floating Callout Pills */}
        <div className="lg:col-span-6 relative flex items-center justify-center py-4 lg:py-2">
          {/* Top-left floating callout */}
          <div className="hidden sm:flex items-center gap-1.5 absolute top-6 left-2 lg:left-0 z-10 rounded-pill border border-edge-medium bg-surface-0/90 backdrop-blur-md px-3 py-1.5 text-2xs font-medium text-fg-primary shadow-md">
            <Wand2 size={12} className="text-accent" />
            <span>Auto Captions</span>
          </div>

          {/* Top-right floating callout */}
          <div className="hidden sm:flex items-center gap-1.5 absolute top-14 right-2 lg:-right-1 z-10 rounded-pill border border-accent/35 bg-surface-0/90 backdrop-blur-md px-3 py-1.5 text-2xs font-medium text-fg-primary shadow-md">
            <Sparkles size={12} className="text-accent" />
            <span>50+ Styles</span>
          </div>

          {/* Bottom-left floating callout */}
          <div className="hidden sm:flex items-center gap-1.5 absolute bottom-12 left-0 lg:-left-2 z-10 rounded-pill border border-edge-medium bg-surface-0/90 backdrop-blur-md px-3 py-1.5 text-2xs font-medium text-fg-primary shadow-md">
            <Lock size={12} className="text-accent" />
            <span>Zero Uploads</span>
          </div>

          {/* Bottom-right floating callout */}
          <div className="hidden sm:flex items-center gap-1.5 absolute bottom-6 right-2 lg:right-0 z-10 rounded-pill border border-edge-medium bg-surface-0/90 backdrop-blur-md px-3 py-1.5 text-2xs font-medium text-fg-primary shadow-md">
            <Film size={12} className="text-accent" />
            <span>HD MP4 Export</span>
          </div>

          {/* Phone-style preview mockup showing real animated caption MP4 */}
          <div className="relative w-full max-w-[270px] sm:max-w-[290px] rounded-[28px] border border-edge-strong/60 bg-black p-2 shadow-lg ring-1 ring-accent/30">
            <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[22px] bg-black">
              <video
                src="/templates/nova.mp4"
                poster="/templates/nova.jpg"
                autoPlay
                loop
                muted
                playsInline
                className="h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-3.5 py-2.5 bg-gradient-to-b from-black/60 to-transparent"
              >
                <span className="text-[10px] font-bold tracking-[0.14em] text-white/95">
                  LAFLUENCE
                </span>
                <span className="rounded-pill bg-accent/85 px-2 py-0.5 text-[9px] font-semibold text-white">
                  9:16
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom icon bar mirroring lafluence.in's quick-value strip */}
      <div className="relative border-t border-edge-subtle bg-surface-0/50 px-6 py-4 lg:px-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {QUICK_PILLARS.map((pillar) => (
            <div key={pillar.title} className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-accent/25 bg-accent/10 text-accent">
                {pillar.icon}
              </span>
              <span className="text-xs font-medium text-fg-primary leading-snug">
                {pillar.title}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function StudioBenefitsSection() {
  return (
    <section className="flex flex-col gap-4 pt-1" aria-labelledby="lafluence-styles-heading">
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div className="flex flex-col gap-1">
          <span className="text-2xs font-semibold uppercase tracking-[0.14em] text-accent">
            Built-In Caption Styles
          </span>
          <h3
            id="lafluence-styles-heading"
            className="m-0 text-lg lg:text-xl font-semibold tracking-[-0.02em] text-fg-primary"
          >
            Real previews rendered right in this editor
          </h3>
        </div>
        <span className="text-2xs text-fg-muted">
          Drop any video to customize fonts, colors, B-roll &amp; motion
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        {SHOWCASE_SAMPLES.map((sample) => (
          <div
            key={sample.id}
            className="group relative overflow-hidden rounded-md border border-edge-subtle bg-black transition-all duration-quick ease-standard hover:border-accent/50 hover:shadow-md"
          >
            <div className="relative aspect-[9/14] w-full overflow-hidden">
              <video
                src={`/templates/${sample.id}.mp4`}
                poster={`/templates/${sample.id}.jpg`}
                autoPlay
                loop
                muted
                playsInline
                className="h-full w-full object-cover transition-transform duration-base ease-standard group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/85 via-black/40 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-3">
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-white">{sample.label}</span>
                  <span className="text-[10px] text-white/75">{sample.tag}</span>
                </div>
                <span className="rounded-pill bg-accent/90 px-2 py-0.5 text-[10px] font-medium text-white">
                  CSS
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function StudioFooter() {
  return (
    <footer className="mt-auto border-t border-edge-subtle bg-surface-0/80 py-5">
      <div className="max-w-[1280px] mx-auto w-full px-5 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-2xs text-fg-muted">
        <div className="flex items-center gap-2">
          <span className="font-semibold tracking-[0.08em] text-fg-secondary">
            LAFLUENCE <span className="text-accent">VIDEO STUDIO</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>Collaborate · Execute · Elevate</span>
        </div>
        <div className="flex items-center gap-3 flex-wrap justify-center">
          <a
            href="https://lafluence.in"
            target="_blank"
            rel="noopener noreferrer"
            className="text-fg-muted hover:text-accent transition-colors no-underline"
          >
            lafluence.in
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="mailto:info@lafluence.in"
            className="text-fg-muted hover:text-accent transition-colors no-underline"
          >
            info@lafluence.in
          </a>
        </div>
      </div>
    </footer>
  );
}
