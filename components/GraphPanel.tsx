import React from 'react';
import Graph2D from './Graph2D';
import Graph3D from './Graph3D';
import { GraphData, GraphNode, GraphViewMode, RelationshipMode } from '../types';

interface GraphPanelProps {
  title: string;
  subtitle?: string;
  data: GraphData;
  selectedNode: GraphNode | null;
  onSelectNode: (node: GraphNode | null) => void;
  viewMode: GraphViewMode;
  onViewModeChange: (mode: GraphViewMode) => void;
  relationshipMode?: RelationshipMode;
  onRelationshipModeChange?: (mode: RelationshipMode) => void;
}

const relationshipModes: RelationshipMode[] = ['outgoing', 'incoming', 'mutual', 'theme'];

export default function GraphPanel({
  title,
  subtitle,
  data,
  selectedNode,
  onSelectNode,
  viewMode,
  onViewModeChange,
  relationshipMode,
  onRelationshipModeChange,
}: GraphPanelProps) {
  return (
    <section className="rounded-[36px] border border-white/10 bg-white/5 p-5 shadow-[0_24px_80px_rgba(2,6,23,0.32)]">
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.24em] text-slate-400">{title}</div>
          {subtitle ? <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">{subtitle}</p> : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onRelationshipModeChange ? (
            <div className="flex flex-wrap items-center gap-2 rounded-full border border-white/10 bg-[#0B1120]/80 p-1">
              {relationshipModes.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onRelationshipModeChange(mode)}
                  className={`rounded-full px-3 py-2 text-xs uppercase tracking-[0.16em] transition ${
                    relationshipMode === mode ? 'bg-white text-slate-950' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          ) : null}

          <div className="flex items-center rounded-full border border-white/10 bg-[#0B1120]/80 p-1">
            {(['2d', '3d'] as GraphViewMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onViewModeChange(mode)}
                className={`rounded-full px-4 py-2 text-sm transition ${
                  viewMode === mode ? 'bg-white text-slate-950' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {mode.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {viewMode === '3d' ? (
        <Graph3D
          data={data}
          onNodeClick={onSelectNode as (node: GraphNode) => void}
          onClearSelection={() => onSelectNode(null)}
          selectedNode={selectedNode}
        />
      ) : (
        <Graph2D data={data} onNodeClick={onSelectNode as (node: GraphNode) => void} selectedNode={selectedNode} />
      )}
    </section>
  );
}
