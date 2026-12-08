import React from 'react';
import type { DiagramStep, IsoActorIcon } from '@api-universe/curriculum';

const SURFACE_FILL: Record<NonNullable<DiagramStep['stateSurface']>, string> = {
  positive: 'var(--color-surface-positive)',
  warning: 'var(--color-surface-warning)',
  database: 'var(--color-surface-database)',
  supporting: 'var(--color-surface-supporting)',
  processing: 'var(--color-surface-processing)',
  neutral: 'var(--color-surface-neutral)',
  success: 'var(--color-surface-success)',
};

export function IsometricIcon({
  icon,
  surface = 'processing',
}: {
  icon: IsoActorIcon;
  surface?: DiagramStep['stateSurface'];
}) {
  const fill = SURFACE_FILL[surface] ?? 'var(--color-surface-processing)';
  const ink = 'var(--color-text-primary)';

  switch (icon) {
    case 'laptop':
    case 'mobile':
      return (
        <g>
          {/* Screen */}
          <polygon
            points="-26,-44 12,-64 12,-18 -26,2"
            fill={fill}
            stroke={ink}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <polygon
            points="-22,-39 8,-55 8,-22 -22,-6"
            fill="var(--color-background-primary)"
            stroke={ink}
            strokeWidth="1"
          />
          {/* Keyboard deck */}
          <polygon
            points="-26,2 12,-18 40,-2 2,18"
            fill="var(--color-surface-neutral)"
            stroke={ink}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <line x1="-10" y1="-2" x2="18" y2="-16" stroke={ink} strokeWidth="1" strokeDasharray="3 3" />
          <line x1="-2" y1="4" x2="26" y2="-10" stroke={ink} strokeWidth="1" strokeDasharray="3 3" />
        </g>
      );

    case 'dns':
    case 'router':
      return (
        <g>
          {/* Isometric cube */}
          <polygon points="0,-42 32,-24 0,-6 -32,-24" fill={fill} stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="-32,-24 0,-6 0,24 -32,6" fill="var(--color-background-secondary)" stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="0,-6 32,-24 32,6 0,24" fill="var(--color-surface-neutral)" stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
          {/* Globe / router glyph */}
          <circle cx="0" cy="-24" r="9" fill="none" stroke={ink} strokeWidth="1.2" />
          <line x1="-9" y1="-24" x2="9" y2="-24" stroke={ink} strokeWidth="1" />
          <line x1="0" y1="-33" x2="0" y2="-15" stroke={ink} strokeWidth="1" />
          <circle cx="-16" cy="-4" r="2.5" fill="none" stroke={ink} strokeWidth="1.2" />
        </g>
      );

    case 'database':
      return (
        <g>
          <path
            d="M -28,-22 L -28,10 C -28,20 28,20 28,10 L 28,-22 Z"
            fill={fill}
            stroke={ink}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <ellipse cx="0" cy="-22" rx="28" ry="11" fill="var(--color-background-secondary)" stroke={ink} strokeWidth="1.6" />
          <path d="M -28,-6 C -28,4 28,4 28,-6" fill="none" stroke={ink} strokeWidth="1.2" />
          <circle cx="-14" cy="4" r="2" fill="var(--color-status-success)" />
        </g>
      );

    case 'server':
    case 'gateway':
    case 'auth':
    case 'cache':
    case 'queue':
    case 'middleware':
    default:
      return (
        <g>
          {/* Tall isometric server prism */}
          <polygon points="0,-48 34,-30 0,-12 -34,-30" fill={fill} stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="-34,-30 0,-12 0,24 -34,6" fill="var(--color-background-secondary)" stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="0,-12 34,-30 34,6 0,24" fill="var(--color-surface-neutral)" stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="-18" cy="-8" r="3" fill="none" stroke={ink} strokeWidth="1.3" />
          <circle cx="16" cy="-2" r="2.8" fill="var(--color-status-success)" />
          <line x1="-22" y1="4" x2="-6" y2="12" stroke={ink} strokeWidth="1.2" />
        </g>
      );
  }
}
