import React from 'react';
import { RankingItem } from '../types';

interface RankingListProps {
  items: RankingItem[];
  selectedId?: string | null;
  onSelect?: (item: RankingItem) => void;
}

function formatFollowers(value?: number) {
  if (!value) return '0';
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${Math.round(value / 1000)}K`;
  return `${value}`;
}

export default function RankingList({ items, selectedId, onSelect }: RankingListProps) {
  return (
    <div className="rounded-[28px] border border-white/10 bg-[#0B1120]/80 p-3">
      <div className="mb-3 px-2 text-xs uppercase tracking-[0.24em] text-slate-400">Rankings</div>
      <div className="max-h-[680px] space-y-1 overflow-y-auto pr-1">
        {items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect?.(item)}
            className={`flex w-full items-center gap-3 rounded-2xl border px-3 py-3 text-left transition ${
              selectedId === item.id
                ? 'border-cyan-300/50 bg-cyan-300/10'
                : 'border-transparent bg-white/0 hover:border-white/10 hover:bg-white/5'
            }`}
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-xs font-semibold text-white">
              {index + 1}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium text-white">{item.name}</div>
              <div className="truncate text-xs text-slate-400">@{item.handle || item.id}</div>
            </div>
            <div className="text-right text-xs text-slate-400">
              <div>{formatFollowers(item.followers)}</div>
              {item.rankChange ? (
                <div className={item.rankChange > 0 ? 'text-emerald-300' : 'text-rose-300'}>
                  {item.rankChange > 0 ? `+${item.rankChange}` : item.rankChange}
                </div>
              ) : null}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
