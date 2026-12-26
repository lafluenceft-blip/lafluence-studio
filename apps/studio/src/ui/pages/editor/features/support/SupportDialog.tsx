import { useMemo, useState, type ReactNode } from 'react';
import { Copy, ExternalLink, Globe, Mail, Scale, Share2, ShieldCheck } from 'lucide-react';
import { AppDialog } from '@ui/_shared/components/Dialog/AppDialog';
import { LinkSharer } from '@presentation/support/services/LinkSharer';
import { TextClipboard } from '@presentation/support/services/TextClipboard';

const LAFLUENCE_WEBSITE_URL = 'https://lafluence.in';
const LAFLUENCE_EMAIL = 'info@lafluence.in';
const UPSTREAM_REPO_URL = 'https://github.com/francozanardi/tscaps';
const AGPL_LICENSE_URL = 'https://www.gnu.org/licenses/agpl-3.0.en.html';
const SHARE_URL = 'https://lafluence.in';
const SHARE_TITLE = 'LAFLUENCE VIDEO STUDIO';
const SHARE_TEXT = 'LAFLUENCE VIDEO STUDIO — browser-based video editor with animated captions, Whisper transcription, B-roll, and MP4 export.';

const SHARE_FEEDBACK_MS = 2400;

const SECTION_TITLE = 'text-sm font-semibold text-fg-primary m-0';
const SECTION_NOTE = 'text-xs text-fg-muted leading-relaxed m-0';

interface SupportDialogProps {
  open: boolean;
  onClose: () => void;
}

/**
 * "About LAFLUENCE VIDEO STUDIO" modal. Displays official brand
 * identity, contact/website links, privacy assurance, and required
 * open-source license & upstream attribution notices (AGPL-3.0 / MIT / CC0).
 */
export function SupportDialog({ open, onClose }: SupportDialogProps) {
  return (
    <AppDialog
      open={open}
      onClose={onClose}
      size="lg"
      title="About LAFLUENCE Video Studio"
      description="Collaborate · Execute · Elevate"
      showCloseButton
    >
      <div className="flex flex-col gap-6">
        <BrandHeader />
        <ConnectSection />
        <OpenSourceSection />
      </div>
    </AppDialog>
  );
}

function BrandHeader() {
  return (
    <div className="flex items-center gap-4 p-4 rounded-sm border border-edge-subtle bg-surface-1">
      <img
        src="/lafluence-mark.png"
        alt="LAFLUENCE"
        className="w-14 h-14 shrink-0 rounded-[12px] bg-black object-contain ring-1 ring-accent/30 shadow-sm"
      />
      <div className="flex flex-col gap-1 min-w-0">
        <div className="text-base font-bold tracking-[0.1em] text-fg-primary">
          LAFLUENCE <span className="text-accent font-semibold">VIDEO STUDIO</span>
        </div>
        <p className="text-xs text-fg-muted m-0 leading-relaxed">
          All video importing, Whisper transcription, caption styling, editing, and MP4 exporting run
          directly in your browser. Your videos never leave your device.
        </p>
      </div>
    </div>
  );
}

function ConnectSection() {
  return (
    <section className="flex flex-col gap-3">
      <h3 className={SECTION_TITLE}>LAFLUENCE</h3>
      <div className="flex flex-col gap-2">
        <ExternalRow
          icon={<Globe size={18} strokeWidth={1.75} />}
          title="Visit lafluence.in"
          subtitle="Explore LAFLUENCE solutions, AR learning, and digital growth services."
          href={LAFLUENCE_WEBSITE_URL}
        />
        <EmailCopyRow />
        <ShareRow />
      </div>
    </section>
  );
}

function OpenSourceSection() {
  return (
    <section className="flex flex-col gap-3">
      <h3 className={SECTION_TITLE}>Open-Source Notices &amp; Licensing</h3>
      <p className={SECTION_NOTE}>
        LAFLUENCE Video Studio is built upon the open-source{' '}
        <strong className="text-fg-secondary font-medium">tscaps</strong> video editor created by
        Franco Zanardi and contributors. Required copyright and license notices are preserved:
      </p>
      <div className="flex flex-col gap-2">
        <ExternalRow
          icon={<Scale size={18} strokeWidth={1.75} />}
          title="GNU AGPL-3.0 License (Studio App &amp; MCP Server)"
          subtitle="Modified source code is made available under the terms of the GNU Affero General Public License v3.0."
          href={AGPL_LICENSE_URL}
        />
        <ExternalRow
          icon={<ShieldCheck size={18} strokeWidth={1.75} />}
          title="Upstream Source: francozanardi/tscaps"
          subtitle="Engine (@tscaps/engine), caption presets, graphics, and skills are licensed under MIT; built-in SFX are CC0 1.0."
          href={UPSTREAM_REPO_URL}
        />
      </div>
    </section>
  );
}

const ROW =
  'flex items-start gap-3 p-3 rounded-sm border border-edge-subtle bg-surface-1 ' +
  'text-left cursor-pointer no-underline transition-colors duration-quick ease-standard ' +
  'hover:bg-surface-3 hover:border-edge-medium ' +
  'focus-visible:outline-none focus-visible:border-accent';

const ROW_ICON = 'shrink-0 text-fg-secondary mt-0.5';
const ROW_TITLE = 'text-sm font-medium text-fg-primary m-0';
const ROW_SUBTITLE = 'text-xs text-fg-muted leading-snug m-0';
const ROW_HINT = 'shrink-0 text-fg-faint self-center';

interface RowLayoutProps {
  icon: ReactNode;
  title: ReactNode;
  subtitle: ReactNode;
  hint?: ReactNode;
}

function RowLayout({ icon, title, subtitle, hint }: RowLayoutProps) {
  return (
    <>
      <span className={ROW_ICON}>{icon}</span>
      <span className="flex-1 min-w-0 flex flex-col gap-0.5">
        <span className={ROW_TITLE}>{title}</span>
        <span className={ROW_SUBTITLE}>{subtitle}</span>
      </span>
      {hint !== undefined && <span className={ROW_HINT}>{hint}</span>}
    </>
  );
}

interface ExternalRowProps {
  icon: ReactNode;
  title: string;
  subtitle: string;
  href: string;
}

function ExternalRow({ icon, title, subtitle, href }: ExternalRowProps) {
  return (
    <a
      className={ROW}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      <RowLayout
        icon={icon}
        title={title}
        subtitle={subtitle}
        hint={<ExternalLink size={14} strokeWidth={1.75} />}
      />
    </a>
  );
}

function ShareRow() {
  const sharer = useMemo(() => new LinkSharer(new TextClipboard()), []);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleShare = () => {
    sharer.share({ url: SHARE_URL, title: SHARE_TITLE, text: SHARE_TEXT }).then((outcome) => {
      if (outcome === 'shared') setFeedback('Shared. Thanks.');
      else if (outcome === 'copied') setFeedback('Link copied.');
      else setFeedback(`Copy this link: ${SHARE_URL}`);
      window.setTimeout(() => setFeedback(null), SHARE_FEEDBACK_MS);
    });
  };

  const subtitle = feedback ?? `Share ${SHARE_URL} with your team or creator network.`;

  return (
    <button type="button" className={ROW} onClick={handleShare}>
      <RowLayout
        icon={<Share2 size={18} strokeWidth={1.75} />}
        title="Share LAFLUENCE Video Studio"
        subtitle={subtitle}
      />
    </button>
  );
}

function EmailCopyRow() {
  const clipboard = useMemo(() => new TextClipboard(), []);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleCopy = () => {
    clipboard.copy(LAFLUENCE_EMAIL).then((copied) => {
      setFeedback(copied ? 'Email copied.' : `Copy this: ${LAFLUENCE_EMAIL}`);
      window.setTimeout(() => setFeedback(null), SHARE_FEEDBACK_MS);
    });
  };

  const subtitle = feedback ?? `Contact us at ${LAFLUENCE_EMAIL}`;

  return (
    <button type="button" className={ROW} onClick={handleCopy}>
      <RowLayout
        icon={<Mail size={18} strokeWidth={1.75} />}
        title="Contact LAFLUENCE"
        subtitle={subtitle}
        hint={<Copy size={14} strokeWidth={1.75} />}
      />
    </button>
  );
}
