"use client";

import { formatTimestamp } from "@/lib/time";
import type { SearchMoment } from "@/lib/types";

type ResultListProps = {
  moments: SearchMoment[];
  question?: string;
  onJump: (seconds: number) => void;
};

function getMomentTitle(rank: number) {
  if (rank === 1) {
    return "Best match";
  }

  if (rank === 2) {
    return "Supporting moment";
  }

  return "Related moment";
}

function isFallbackLabel(label: string) {
  return label.startsWith('Likely match for "');
}

export function ResultList({ moments, question, onJump }: ResultListProps) {
  return (
    <div className="grain card-shadow rounded-[28px] border border-[color:var(--border)] bg-[color:var(--surface)] p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Matching moments</h2>
        <span className="text-sm text-[color:var(--muted)]">
          {moments.length} result{moments.length === 1 ? "" : "s"}
        </span>
      </div>

      {moments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[color:var(--border)] bg-white/65 p-4 text-sm text-[color:var(--muted)]">
          No strong matches found yet. Try a more specific prompt or ask about a visible action in
          the video.
        </div>
      ) : (
        <div className="space-y-3">
          {moments.map((moment, index) => (
            <button
              key={moment.id}
              type="button"
              onClick={() => onJump(moment.startSec)}
              className="block w-full rounded-2xl border border-[color:var(--border)] bg-white/80 p-4 text-left transition hover:border-[color:var(--accent)] hover:bg-white"
            >
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="rounded-full bg-[color:var(--accent-soft)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--accent)]">
                  Jump to {formatTimestamp(moment.startSec)}
                </span>
                {moment.rank ? (
                  <span className="text-xs text-[color:var(--muted)]">Rank {moment.rank}</span>
                ) : null}
              </div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--muted)]">
                {getMomentTitle(index + 1)}
              </p>
              <p className="mt-2 text-sm leading-6 text-[color:var(--text)]">
                {isFallbackLabel(moment.label) && question
                  ? `Likely section related to "${question}".`
                  : moment.label}
              </p>
              <p className="mt-2 text-xs uppercase tracking-[0.18em] text-[color:var(--muted)]">
                {formatTimestamp(moment.startSec)} - {formatTimestamp(moment.endSec)}
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
