import React from 'react';

export type StickyTone = 'pink' | 'blush' | 'lavender-pink' | 'peach-rose' | 'lilac' | 'white';

const TONE_ORDER: StickyTone[] = [
  'pink',
  'blush',
  'lavender-pink',
  'peach-rose',
  'lilac',
  'white',
];

const TONE_CLASSES: Record<StickyTone, string> = {
  pink: 'bg-note-pink border border-border',
  blush: 'bg-note-blush border border-border',
  'lavender-pink': 'bg-note-lavender-pink border border-border',
  'peach-rose': 'bg-note-peach-rose border border-border',
  lilac: 'bg-note-lilac border border-border',
  white: 'bg-note-white border-2 border-primary',
};

interface StickyCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Rotate automatically through the sticky-note pastel palette by index */
  index?: number;
  /** Override the pastel tone */
  tone?: StickyTone;
  /** Show the translucent tape strip at the top center */
  tape?: boolean;
  /** Apply the gentle desktop-only tilt (<=1deg) that straightens on hover */
  tilt?: boolean;
  children: React.ReactNode;
}

const StickyCard: React.FC<StickyCardProps> = ({
  index = 0,
  tone,
  tape = true,
  tilt = true,
  className = '',
  children,
  ...rest
}) => {
  const safeIndex = Math.abs(index) % TONE_ORDER.length;
  const resolvedTone = tone ?? TONE_ORDER[safeIndex];
  const tiltClass = tilt ? `sticky-tilt-${safeIndex}` : '';

  return (
    <div
      className={`sticky-note ${TONE_CLASSES[resolvedTone]} ${tiltClass} ${className}`}
      {...rest}
    >
      {tape && <span aria-hidden="true" className="sticky-tape" />}
      {children}
    </div>
  );
};

export default StickyCard;
