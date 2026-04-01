import React, { startTransition, useDeferredValue, useEffect, useMemo, useState } from 'react';
import GraphPanel from '../components/GraphPanel';
import ProfileSummaryCard from '../components/ProfileSummaryCard';
import RankingList from '../components/RankingList';
import ThemePill from '../components/ThemePill';
import { fetchProfile, fetchRankings } from '../lib/api';
import { GraphNode, GraphViewMode, ProfileGroup, ProfilePayload, RankingItem, RankingsPayload, RelationshipMode, ThemeTag } from '../types';

export default function RankingsPage() {
  const [rankings, setRankings] = useState<RankingsPayload | null>(null);
  const [selected, setSelected] = useState<RankingItem | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<ProfilePayload | null>(null);
  const [relationshipMode, setRelationshipMode] = useState<RelationshipMode>('outgoing');
  const [viewMode, setViewMode] = useState<GraphViewMode>('3d');
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState<ProfileGroup | 'all'>('all');
  const [themeFilter, setThemeFilter] = useState<ThemeTag | 'all'>('all');

  const deferredSearch = useDeferredValue(search);

  useEffect(() => {
    let cancelled = false;
    fetchRankings().then((payload) => {
      if (cancelled) return;
      setRankings(payload);
      setSelected(payload.items[0] || null);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!selected) return;
    let cancelled = false;
    fetchProfile(selected.handle || selected.id, relationshipMode).then((payload) => {
      if (!cancelled) setSelectedProfile(payload);
    });
    return () => {
      cancelled = true;
    };
  }, [selected, relationshipMode]);

  const filteredItems = useMemo(() => {
    if (!rankings) return [];
    const query = deferredSearch.trim().toLowerCase();
    return rankings.items.filter((item) => {
      const matchesQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        (item.handle || '').toLowerCase().includes(query) ||
        (item.role || '').toLowerCase().includes(query);
      const matchesGroup = groupFilter === 'all' || item.group === groupFilter;
      const matchesTheme = themeFilter === 'all' || item.themes?.includes(themeFilter);
      return matchesQuery && matchesGroup && matchesTheme;
    });
  }, [deferredSearch, groupFilter, rankings, themeFilter]);

  const themes = useMemo(() => {
    if (!rankings) return [];
    return Array.from(new Set(rankings.items.flatMap((item) => item.themes || [])));
  }, [rankings]);

  const handleSelect = (item: RankingItem) => {
    startTransition(() => {
      setSelected(item);
    });
  };

  if (!rankings) {
    return <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-slate-300">Loading rankings...</div>;
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[36px] border border-white/10 bg-white/5 p-7">
        <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Rankings</div>
        <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-white">Browse the graph as a searchable ranking database.</h1>
        <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name, handle, or role"
            className="w-full rounded-2xl border border-white/10 bg-[#0B1120]/80 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/50 lg:max-w-md"
          />
          <div className="text-sm text-slate-400">Updated {rankings.lastUpdated}</div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <ThemePill theme="all" active={groupFilter === 'all'} onClick={() => setGroupFilter('all')} />
          {(['company', 'founder', 'researcher', 'investor', 'media'] as const).map((group) => (
            <ThemePill key={group} theme={group} active={groupFilter === group} onClick={() => setGroupFilter(group)} />
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <ThemePill theme="all themes" active={themeFilter === 'all'} onClick={() => setThemeFilter('all')} />
          {themes.map((theme) => (
            <ThemePill key={theme} theme={theme} active={themeFilter === theme} onClick={() => setThemeFilter(theme)} />
          ))}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.78fr_1.22fr]">
        <RankingList items={filteredItems} selectedId={selected?.id} onSelect={handleSelect} />

        <div className="space-y-6">
          {selectedProfile ? <ProfileSummaryCard profile={selectedProfile.profile} /> : null}
          {selectedProfile ? (
            <GraphPanel
              title="Relationship graph"
              subtitle="Switch relationship mode to view who they follow, who follows them, mutuals, or shared-theme neighbors."
              data={selectedProfile.graph}
              selectedNode={selectedProfile.profile}
              onSelectNode={(node) => {
                if (!node) return;
                const next = rankings.items.find((item) => item.id === node.id || item.handle === node.handle);
                if (next) handleSelect(next);
              }}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              relationshipMode={relationshipMode}
              onRelationshipModeChange={setRelationshipMode}
            />
          ) : null}
        </div>
      </section>
    </div>
  );
}
