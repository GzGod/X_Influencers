import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Link2, MapPin, Users } from 'lucide-react';
import { RankingItem } from '../types';

interface ProfileSummaryCardProps {
  profile: RankingItem;
  compact?: boolean;
}

function formatNumber(value?: number) {
  if (!value) return '0';
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return `${value}`;
}

export default function ProfileSummaryCard({ profile, compact = false }: ProfileSummaryCardProps) {
  const imageSrc = profile.imageUrl || (profile.handle ? `https://unavatar.io/twitter/${profile.handle}` : undefined);
  const href = profile.handle ? `https://x.com/${profile.handle}` : undefined;

  return (
    <div className="rounded-[28px] border border-white/10 bg-[#0C1321]/80 p-5 shadow-[0_20px_60px_rgba(2,6,23,0.35)]">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          {imageSrc ? (
            <img src={imageSrc} alt={profile.name} className="h-16 w-16 rounded-2xl bg-slate-800 object-cover" />
          ) : (
            <div className="h-16 w-16 rounded-2xl bg-slate-800" />
          )}
          <div>
            <Link to={`/profile/${profile.handle || profile.id}`} className="text-lg font-semibold text-white hover:text-cyan-200">
              {profile.name}
            </Link>
            <div className="mt-1 text-sm text-slate-400">@{profile.handle || profile.id}</div>
            {profile.role ? <div className="mt-2 text-sm text-slate-300">{profile.role}</div> : null}
          </div>
        </div>
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200 transition hover:bg-white/10 hover:text-white"
          >
            X <ExternalLink className="h-4 w-4" />
          </a>
        ) : null}
      </div>

      {!compact ? (
        <>
          {profile.bio ? <p className="mt-4 text-sm leading-6 text-slate-300">{profile.bio}</p> : null}
          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-400">
            {profile.location ? (
              <div className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                {profile.location}
              </div>
            ) : null}
            {profile.website ? (
              <a href={profile.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-cyan-200">
                <Link2 className="h-4 w-4" />
                {profile.website.replace(/^https?:\/\//, '')}
              </a>
            ) : null}
            <div className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4" />
              {formatNumber(profile.followers)} followers
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
