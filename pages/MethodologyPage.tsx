import React, { useEffect, useState } from 'react';
import ThemePill from '../components/ThemePill';
import { fetchMethodology } from '../lib/api';
import { MethodologyPayload } from '../types';

export default function MethodologyPage() {
  const [data, setData] = useState<MethodologyPayload | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchMethodology().then((payload) => {
      if (!cancelled) setData(payload);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!data) {
    return <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-slate-300">Loading methodology...</div>;
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[36px] border border-white/10 bg-white/5 p-7">
        <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Methodology</div>
        <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-white">Why each profile is here, and how the ranking works.</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-slate-300">
          This page explains the current collection logic, ranking formula, topic taxonomy, and freshness signals used by the app.
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_0.8fr]">
        <div className="rounded-[28px] border border-white/10 bg-[#0B1120]/80 p-6">
          <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Collection overview</div>
          <div className="mt-4 space-y-3 text-slate-300">
            {data.overview.map((item, index) => (
              <p key={`${item}-${index}`} className="rounded-2xl border border-white/10 bg-white/5 p-4 leading-7">
                {item}
              </p>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[28px] border border-white/10 bg-[#0B1120]/80 p-6">
            <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Current score formula</div>
            <div className="mt-4 rounded-2xl border border-cyan-300/20 bg-cyan-300/10 p-5 font-mono text-sm text-cyan-100">
              {data.scoreFormula}
            </div>
          </div>

          <div className="rounded-[28px] border border-white/10 bg-[#0B1120]/80 p-6">
            <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Freshness</div>
            <div className="mt-4 space-y-2 text-sm text-slate-300">
              <div>Last updated: {data.lastUpdated}</div>
              <div>Snapshots available: {data.snapshotCount}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-[28px] border border-white/10 bg-white/5 p-6">
        <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Topic taxonomy</div>
        <div className="mt-4 flex flex-wrap gap-2">
          {data.themes.map((theme) => (
            <ThemePill key={theme} theme={theme} />
          ))}
        </div>
      </section>
    </div>
  );
}
