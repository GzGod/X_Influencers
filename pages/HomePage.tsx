import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import GraphPanel from '../components/GraphPanel';
import ProfileSummaryCard from '../components/ProfileSummaryCard';
import StatCard from '../components/StatCard';
import ThemePill from '../components/ThemePill';
import { fetchHome } from '../lib/api';
import { GraphNode, GraphViewMode, HomePayload } from '../types';

export default function HomePage() {
  const [data, setData] = useState<HomePayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [viewMode, setViewMode] = useState<GraphViewMode>('3d');

  useEffect(() => {
    let cancelled = false;
    fetchHome()
      .then((payload) => {
        if (cancelled) return;
        setData(payload);
      })
      .catch((reason) => {
        if (cancelled) return;
        setError(reason instanceof Error ? reason.message : 'Failed to load home data');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!data || selectedNode) return;
    setSelectedNode(data.featuredProfiles[0] || null);
  }, [data, selectedNode]);

  if (error) {
    return <div className="rounded-3xl border border-rose-400/20 bg-rose-400/10 p-6 text-rose-100">{error}</div>;
  }

  if (!data) {
    return <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-slate-300">Loading home data...</div>;
  }

  return (
    <div className="space-y-8">
      <section className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="rounded-[36px] border border-white/10 bg-white/5 p-7 shadow-[0_24px_80px_rgba(2,6,23,0.38)]">
          <div className="inline-flex rounded-full border border-cyan-300/25 bg-cyan-300/10 px-3 py-1 text-xs uppercase tracking-[0.24em] text-cyan-100">
            AI discovery graph
          </div>
          <h1 className="mt-5 max-w-3xl font-display text-4xl font-bold tracking-tight text-white md:text-5xl">
            Find the people, labs, and operators shaping AI discourse on X.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
            Browse ranked AI voices, inspect relationship maps, jump from known names to adjacent experts, and keep up with who is newly rising.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/rankings" className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-100">
              Explore rankings
            </Link>
            <Link to="/methodology" className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
              Why these profiles?
            </Link>
          </div>
        </div>

        {selectedNode ? <ProfileSummaryCard profile={selectedNode} /> : null}
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <StatCard label="Profiles" value={data.stats.profiles} hint="AI-relevant people and orgs in the graph" />
        <StatCard label="Relationships" value={data.stats.relationships} hint="Follow edges captured in the network" />
        <StatCard label="Last Updated" value={data.stats.lastUpdated} hint="Snapshot currently powering the site" />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
        <GraphPanel
          title="Network Preview"
          subtitle="Switch between 2D and 3D, then click nodes to inspect who anchors the graph."
          data={data.graph}
          selectedNode={selectedNode}
          onSelectNode={setSelectedNode}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        <div className="space-y-6">
          <div className="rounded-[28px] border border-white/10 bg-[#0B1120]/80 p-5">
            <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Featured themes</div>
            <div className="mt-4 flex flex-wrap gap-2">
              {data.featuredThemes.map((item) => (
                <ThemePill key={item.theme} theme={`${item.theme} · ${item.count}` as any} />
              ))}
            </div>
          </div>

          <div className="rounded-[28px] border border-white/10 bg-[#0B1120]/80 p-5">
            <div className="flex items-center justify-between">
              <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Recent additions</div>
              <Link to="/rankings" className="text-sm text-cyan-200 hover:text-cyan-100">
                See all
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {data.recentAdditions.length > 0 ? (
                data.recentAdditions.slice(0, 3).map((profile) => <ProfileSummaryCard key={profile.id} profile={profile} compact />)
              ) : (
                <div className="rounded-2xl border border-dashed border-white/10 p-4 text-sm text-slate-400">
                  Recent additions will appear after the next snapshot diff.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[28px] border border-white/10 bg-white/5 p-5">
          <div className="mb-4 text-xs uppercase tracking-[0.24em] text-slate-400">Rising profiles</div>
          <div className="space-y-3">
            {data.risingProfiles.length > 0 ? (
              data.risingProfiles.map((profile) => <ProfileSummaryCard key={profile.id} profile={profile} compact />)
            ) : (
              <div className="rounded-2xl border border-dashed border-white/10 p-4 text-sm text-slate-400">
                Rank movement appears when at least two snapshots are available.
              </div>
            )}
          </div>
        </div>

        <div className="rounded-[28px] border border-white/10 bg-white/5 p-5">
          <div className="mb-4 text-xs uppercase tracking-[0.24em] text-slate-400">Featured profiles</div>
          <div className="space-y-3">
            {data.featuredProfiles.slice(0, 3).map((profile) => (
              <ProfileSummaryCard key={profile.id} profile={profile} compact />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
