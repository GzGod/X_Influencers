import React from 'react';
import { ThemeTag } from '../types';

interface ThemePillProps {
  theme: ThemeTag | string;
  active?: boolean;
  onClick?: () => void;
}

export default function ThemePill({ theme, active, onClick }: ThemePillProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-sm transition ${
        active
          ? 'border-cyan-300/70 bg-cyan-300/15 text-cyan-100'
          : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/20 hover:bg-white/10 hover:text-white'
      }`}
    >
      {theme}
    </button>
  );
}
