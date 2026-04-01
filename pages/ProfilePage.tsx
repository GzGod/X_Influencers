import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import GraphPanel from '../components/GraphPanel';
import ProfileSummaryCard from '../components/ProfileSummaryCard';
import ThemePill from '../components/ThemePill';
import { fetchProfile } from '../lib/api';
import { GraphViewMode, ProfilePayload, RelationshipMode } from '../types';

export default function ProfilePage() {
  const { handle = '' } = useParams();
  const [data, setData] = useState<ProfilePayload | null>(null);
  const [relationshipMode, setRelationshipMode] = useState<RelationshipMode>('outgoing');
  const [viewMode, setViewMode] = useState<GraphViewMode>('3d');

  useEffect(() => {
    let cancelled = false;
    fetchProfile(handle, relationshipMode).then((payload) => {
      if (!cancelled) setData(payload);
    });
    return () => {
      cancelled = true;
    };
  }, [handle, relationshipMode]);

  if (!data) {
    return <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-slate-300">Loading profile...</div>;
  }

  return (
    <div className="space-y-6">
      <ProfileSummaryCard profile={data.profile} />

      <section className="grid gap-4 md:grid-cols-4">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Outgoing</div>
          <div className="mt-3 text-3xl font-semibold text-white">{data.relationshipCounts.outgoing}</div>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Incoming</div>
          <div className="mt-3 text-3xl font-semibold text-white">{data.relationshipCounts.incoming}</div>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Mutual</div>
          <div className="mt-3 text-3xl font-semibold text-white">{data.relationshipCounts.mutual}</div>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Theme Links</div>
          <div className="mt-3 text-3xl font-semibold text-white">{data.relationshipCounts.theme}</div>
        </div>
      </section>

      <GraphPanel
        title="Profile graph"
        subtitle="Explore this profile through direct follow edges, followers, mutuals, and shared-topic neighbors."
        data={data.graph}
        selectedNode={data.profile}
        onSelectNode={() => undefined}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        relationshipMode={relationshipMode}
        onRelationshipModeChange={setRelationshipMode}
      />

      <section className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="rounded-[28px] border border-white/10 bg-[#0B1120]/80 p-6">
          <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Themes</div>
          <div className="mt-4 flex flex-wrap gap-2">
            {(data.profile.themes || []).map((theme) => (
              <ThemePill key={theme} theme={theme} />
            ))}
          </div>

          <div className="mt-6 text-xs uppercase tracking-[0.24em] text-slate-400">Why this profile is included</div>
          <div className="mt-4 space-y-3">
            {data.whyIncluded.map((reason, index) => (
              <div key={`${reason}-${index}`} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm leading-6 text-slate-300">
                {reason}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[28px] border border-white/10 bg-[#0B1120]/80 p-6">
          <div className="mb-4 text-xs uppercase tracking-[0.24em] text-slate-400">Recommended next follows</div>
          <div className="space-y-3">
            {data.recommendations.map((profile) => (
              <ProfileSummaryCard key={profile.id} profile={profile} compact />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
