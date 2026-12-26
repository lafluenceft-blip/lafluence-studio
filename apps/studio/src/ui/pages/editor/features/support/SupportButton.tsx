import { useState } from 'react';
import { Info } from 'lucide-react';
import { Tooltip } from '@ui/_shared/components/Tooltip/Tooltip';
import { SupportDialog } from '@ui/pages/editor/features/support/SupportDialog';
import { useTelemetry } from '@ui/_shared/contexts/modules/TelemetryContext';

const BUTTON =
  'inline-flex items-center justify-center w-8 h-8 bg-transparent border border-transparent rounded-xs ' +
  'text-fg-secondary cursor-pointer transition-colors duration-quick ease-standard ' +
  'hover:bg-surface-2 hover:border-edge-medium hover:text-fg-primary ' +
  'focus-visible:outline-none focus-visible:border-accent';

/**
 * Toolbar entry point for the "About LAFLUENCE VIDEO STUDIO" modal.
 * Owns its own open/close state — parent only decides whether to render it.
 */
export function SupportButton() {
  const [open, setOpen] = useState(false);
  const telemetry = useTelemetry();

  const handleOpen = () => {
    telemetry.capture('support_opened');
    setOpen(true);
  };

  return (
    <>
      <Tooltip text="About LAFLUENCE Video Studio" position="bottom">
        <button
          type="button"
          className={BUTTON}
          onClick={handleOpen}
          aria-label="About LAFLUENCE Video Studio"
        >
          <Info size={16} strokeWidth={1.75} />
        </button>
      </Tooltip>
      <SupportDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}
