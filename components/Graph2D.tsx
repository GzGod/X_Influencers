import React, { useMemo, useRef } from 'react';
import ForceGraph2D, { ForceGraphMethods } from 'react-force-graph-2d';
import { GraphData, GraphNode } from '../types';

interface Graph2DProps {
  data: GraphData;
  onNodeClick: (node: GraphNode) => void;
  selectedNode?: GraphNode | null;
}

function getNodeId(value: string | GraphNode): string {
  return typeof value === 'string' ? value : value.id;
}

const colors: Record<string, string> = {
  company: '#fbbf24',
  founder: '#38bdf8',
  researcher: '#c084fc',
  investor: '#86efac',
  media: '#f9a8d4',
};

export default function Graph2D({ data, onNodeClick, selectedNode }: Graph2DProps) {
  const graphRef = useRef<ForceGraphMethods>();

  const graphData = useMemo(
    () => ({
      nodes: data.nodes.map((node) => ({ ...node })),
      links: data.links.map((link) => ({ ...link })),
    }),
    [data]
  );

  return (
    <div className="h-[520px] overflow-hidden rounded-[28px] border border-white/10 bg-[#09111F]">
      <ForceGraph2D
        ref={graphRef as any}
        graphData={graphData}
        backgroundColor="#09111F"
        nodeRelSize={6}
        cooldownTicks={120}
        onNodeClick={(node) => onNodeClick(node as GraphNode)}
        linkColor={(link) => {
          const source = getNodeId(link.source as string | GraphNode);
          const target = getNodeId(link.target as string | GraphNode);
          if (!selectedNode) return 'rgba(255,255,255,0.12)';
          if (source === selectedNode.id || target === selectedNode.id) return 'rgba(125,211,252,0.7)';
          return 'rgba(255,255,255,0.06)';
        }}
        nodeCanvasObject={(node, ctx, globalScale) => {
          const item = node as GraphNode;
          const color = colors[item.group] || '#cbd5e1';
          const isSelected = selectedNode?.id === item.id;
          const label = item.name;
          const fontSize = 12 / globalScale;

          ctx.beginPath();
          ctx.arc(item.x || 0, item.y || 0, isSelected ? 8 : 5, 0, 2 * Math.PI, false);
          ctx.fillStyle = isSelected ? '#ffffff' : color;
          ctx.fill();

          ctx.font = `${fontSize}px Inter, sans-serif`;
          ctx.fillStyle = 'rgba(255,255,255,0.84)';
          ctx.fillText(label, (item.x || 0) + 10, (item.y || 0) + 4);
        }}
      />
    </div>
  );
}
