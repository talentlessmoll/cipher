import React from 'react';
import { FrequencyStats } from '../lib/ciphers';

export function FrequencyChart({ stats }: { stats: FrequencyStats }) {
  const maxPct = Math.max(13, ...stats.counts.map((c) => c.pct));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-4 font-mono text-[11px] text-ink-soft">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-[2px] bg-seal" /> Sample
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-brass" /> English baseline
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-ink-muted tabular-nums">
          <span>Letters: <strong>{stats.totalLetters}</strong></span>
          <span title="Index of Coincidence: ~0.067 for English, ~0.038 for random/polyalphabetic">
            IC: <strong>{stats.ic.toFixed(3)}</strong>
          </span>
          <span title="Lower chi-squared means closer to standard English">
            χ²: <strong>{stats.chiSquared.toFixed(1)}</strong>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-13 sm:grid-cols-26 gap-1 items-end h-28 pt-2 border-b border-rule">
        {stats.counts.map((c) => {
          const sampleH = (c.pct / maxPct) * 100;
          const engBottom = (c.english / maxPct) * 100;
          return (
            <div
              key={c.letter}
              className="relative h-full flex flex-col justify-end items-center group"
              title={`${c.letter.toUpperCase()}: ${c.count} (${c.pct.toFixed(1)}%) · English ${c.english.toFixed(1)}%`}
            >
              <div
                className="w-full max-w-[14px] rounded-t-[2px] bg-seal/85 group-hover:bg-seal transition-all"
                style={{ height: `${Math.max(c.count ? 2 : 0, sampleH)}%` }}
              />
              <div
                className="absolute inset-x-0 h-[2px] bg-brass pointer-events-none"
                style={{ bottom: `${engBottom}%` }}
              />
            </div>
          );
        })}
      </div>
      <div className="grid grid-cols-13 sm:grid-cols-26 gap-1 text-center font-mono text-[9.5px] uppercase text-ink-soft">
        {stats.counts.map((c) => (
          <span key={c.letter}>{c.letter}</span>
        ))}
      </div>
    </div>
  );
}
