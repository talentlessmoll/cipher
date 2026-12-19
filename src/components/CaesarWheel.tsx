import React from 'react';
import { ALPHABET } from '../lib/ciphers';

export function CaesarWheel({ shift, onShift }: { shift: number; onShift: (s: number) => void }) {
  const size = 248;
  const cx = size / 2;
  const cy = size / 2;
  const outerR = 104;
  const innerR = 76;
  const letters = ALPHABET.toUpperCase().split('');
  const normShift = ((shift % 26) + 26) % 26;
  const innerAngle = (-normShift * 360) / 26;

  return (
    <div className="flex flex-col items-center gap-2">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="select-none max-w-full h-auto"
        role="img"
        aria-label={`Caesar cipher wheel showing shift of ${normShift}`}
      >
        {/* Brass outer rim */}
        <circle cx={cx} cy={cy} r={118} fill="var(--ca-sunk)" stroke="var(--ca-rule-strong)" strokeWidth="1.5" />
        <circle cx={cx} cy={cy} r={90} fill="var(--ca-sheet)" stroke="var(--ca-brass)" strokeWidth="1.5" />
        <circle cx={cx} cy={cy} r={61} fill="var(--ca-paper)" stroke="var(--ca-rule-strong)" strokeWidth="1" />

        {/* Alignment marker at 12 o'clock */}
        <path d={`M ${cx - 5} 2 L ${cx + 5} 2 L ${cx} 11 Z`} fill="var(--ca-seal)" />

        {/* Plaintext outer ring */}
        {letters.map((l, i) => {
          const deg = (i * 360) / 26 - 90;
          const rad = (deg * Math.PI) / 180;
          const x = cx + outerR * Math.cos(rad);
          const y = cy + outerR * Math.sin(rad);
          return (
            <text
              key={`o-${l}`}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="10"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight={i === 0 ? '700' : '500'}
              fill={i === 0 ? 'var(--ca-seal)' : 'var(--ca-ink)'}
            >
              {l}
            </text>
          );
        })}

        {/* Rotating ciphertext inner ring */}
        <g
          style={{
            transform: `rotate(${innerAngle}deg)`,
            transformOrigin: `${cx}px ${cy}px`,
            transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {letters.map((l, i) => {
            const deg = (i * 360) / 26 - 90;
            const rad = (deg * Math.PI) / 180;
            const x = cx + innerR * Math.cos(rad);
            const y = cy + innerR * Math.sin(rad);
            return (
              <text
                key={`i-${l}`}
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="9.5"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight={i === normShift ? '700' : '500'}
                fill={i === normShift ? 'var(--ca-brass)' : 'var(--ca-ink-muted)'}
                style={{
                  transform: `rotate(${-innerAngle}deg)`,
                  transformOrigin: `${x}px ${y}px`,
                }}
              >
                {l}
              </text>
            );
          })}
        </g>

        {/* Center medallion */}
        <text
          x={cx}
          y={cy - 9}
          textAnchor="middle"
          fontSize="10"
          fontFamily="IBM Plex Mono, monospace"
          fill="var(--ca-ink-soft)"
          letterSpacing="0.14em"
        >
          SHIFT
        </text>
        <text
          x={cx}
          y={cy + 14}
          textAnchor="middle"
          fontSize="26"
          fontFamily="Newsreader, Georgia, serif"
          fontWeight="600"
          fill="var(--ca-ink)"
        >
          +{normShift}
        </text>
      </svg>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onShift((normShift + 25) % 26)}
          className="px-2.5 py-1 text-xs font-mono border border-rule bg-sheet hover:border-brass rounded cursor-pointer"
        >
          −1
        </button>
        <span className="text-[11px] font-mono text-ink-soft">
          A → <strong className="text-brass">{letters[normShift]}</strong>
        </span>
        <button
          type="button"
          onClick={() => onShift((normShift + 1) % 26)}
          className="px-2.5 py-1 text-xs font-mono border border-rule bg-sheet hover:border-brass rounded cursor-pointer"
        >
          +1
        </button>
      </div>
    </div>
  );
}
