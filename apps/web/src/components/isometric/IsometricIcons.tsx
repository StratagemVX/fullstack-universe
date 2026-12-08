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
  screenText,
}: {
  icon: IsoActorIcon;
  surface?: DiagramStep['stateSurface'];
  screenText?: string;
}) {
  const fill = SURFACE_FILL[surface] ?? 'var(--color-surface-processing)';
  const ink = 'var(--color-text-primary)';

  switch (icon) {
    case 'laptop':
    case 'browser-window':
    case 'mobile':
      return (
        <g>
          {/* Screen */}
          <polygon
            points="-30,-48 16,-72 16,-18 -30,6"
            fill={fill}
            stroke={ink}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <polygon
            points="-25,-42 11,-61 11,-23 -25,-4"
            fill="var(--color-background-primary)"
            stroke={ink}
            strokeWidth="1"
          />
          {/* Visible screen content (never visually blank when preview exists) */}
          {screenText ? (
            <text
              x="-7"
              y="-30"
              textAnchor="middle"
              fontSize="7.5"
              fontWeight="700"
              fontFamily="var(--font-mono)"
              fill={ink}
            >
              {screenText.slice(0, 14)}
            </text>
          ) : (
            <line x1="-18" y1="-34" x2="4" y2="-45" stroke={ink} strokeWidth="1.2" opacity="0.5" />
          )}
          {/* Keyboard / base deck */}
          <polygon
            points="-30,6 16,-18 44,-2 -2,22"
            fill="var(--color-surface-neutral)"
            stroke={ink}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <line x1="-12" y1="0" x2="18" y2="-15" stroke={ink} strokeWidth="1" strokeDasharray="3 3" />
          <line x1="-4" y1="6" x2="26" y2="-9" stroke={ink} strokeWidth="1" strokeDasharray="3 3" />
        </g>
      );

    case 'dom-tree':
    case 'css-sheet':
    case 'js-runtime':
      return (
        <g>
          <polygon points="0,-44 30,-27 0,-10 -30,-27" fill={fill} stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="-30,-27 0,-10 0,20 -30,3" fill="var(--color-background-secondary)" stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="0,-10 30,-27 30,3 0,20" fill="var(--color-surface-neutral)" stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
          {/* Tree / code lines */}
          <circle cx="0" cy="-27" r="4" fill="var(--color-background-primary)" stroke={ink} strokeWidth="1.2" />
          <line x1="-14" y1="-2" x2="-4" y2="3" stroke={ink} strokeWidth="1.3" />
          <line x1="-14" y1="5" x2="-4" y2="10" stroke={ink} strokeWidth="1.3" />
        </g>
      );

    case 'dns':
    case 'router':
      return (
        <g>
          <polygon points="0,-42 32,-24 0,-6 -32,-24" fill={fill} stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="-32,-24 0,-6 0,24 -32,6" fill="var(--color-background-secondary)" stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="0,-6 32,-24 32,6 0,24" fill="var(--color-surface-neutral)" stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="0" cy="-24" r="9" fill="none" stroke={ink} strokeWidth="1.2" />
          <line x1="-9" y1="-24" x2="9" y2="-24" stroke={ink} strokeWidth="1" />
          <line x1="0" y1="-33" x2="0" y2="-15" stroke={ink} strokeWidth="1" />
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

    case 'lock':
      return (
        <g>
          <polygon points="0,-42 28,-26 0,-10 -28,-26" fill={fill} stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="-28,-26 0,-10 0,22 -28,6" fill="var(--color-background-secondary)" stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="0,-10 28,-26 28,6 0,22" fill="var(--color-surface-neutral)" stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
          <rect x="-8" y="-29" width="16" height="12" rx="2" fill="var(--color-background-primary)" stroke={ink} strokeWidth="1.2" />
        </g>
      );

    case 'test-runner':
      return (
        <g>
          <polygon points="0,-44 30,-27 0,-10 -30,-27" fill={fill} stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="-30,-27 0,-10 0,22 -30,5" fill="var(--color-background-secondary)" stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="0,-10 30,-27 30,5 0,22" fill="var(--color-surface-neutral)" stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
          <polyline points="-8,-26 -2,-20 9,-31" fill="none" stroke="var(--color-status-success)" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );

    case 'server':
    case 'gateway':
    case 'auth':
    case 'cache':
    case 'queue':
    case 'worker':
    case 'middleware':
    default:
      return (
        <g>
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
