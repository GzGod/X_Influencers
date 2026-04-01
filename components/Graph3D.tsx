import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ForceGraph3D, { ForceGraphMethods } from 'react-force-graph-3d';
import * as THREE from 'three';
import { GraphData, GraphNode } from '../types';

interface Graph3DProps {
  data: GraphData;
  onNodeClick: (node: GraphNode) => void;
  onClearSelection: () => void;
  selectedNode?: GraphNode | null;
  keepOrphans?: boolean;
}

function getNodeId(value: string | GraphNode) {
  return typeof value === 'string' ? value : value.id;
}

const colors: Record<string, string> = {
  company: '#fbbf24',
  founder: '#38bdf8',
  researcher: '#c084fc',
  investor: '#86efac',
  media: '#f9a8d4',
};

export default function Graph3D({ data, onNodeClick, onClearSelection, selectedNode, keepOrphans = false }: Graph3DProps) {
  const graphRef = useRef<ForceGraphMethods>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 1200, height: 520 });

  useEffect(() => {
    const updateSize = () => {
      if (!containerRef.current) return;
      setDimensions({
        width: containerRef.current.clientWidth,
        height: containerRef.current.clientHeight,
      });
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    const observer = new ResizeObserver(updateSize);
    if (containerRef.current) observer.observe(containerRef.current);

    return () => {
      window.removeEventListener('resize', updateSize);
      observer.disconnect();
    };
  }, []);

  const processedData = useMemo(() => {
    const nodeMap = new Map<string, GraphNode>();
    data.nodes.forEach((node) => {
      if (node?.id) nodeMap.set(String(node.id), { ...node });
    });

    const links = data.links
      .map((link) => ({
        source: getNodeId(link.source),
        target: getNodeId(link.target),
        value: link.value || 1,
      }))
      .filter((link) => nodeMap.has(link.source) && nodeMap.has(link.target));

    if (keepOrphans) {
      return { nodes: Array.from(nodeMap.values()), links };
    }

    const connected = new Set<string>();
    links.forEach((link) => {
      connected.add(link.source);
      connected.add(link.target);
    });

    return {
      nodes: Array.from(nodeMap.values()).filter((node) => connected.has(node.id)),
      links,
    };
  }, [data, keepOrphans]);

  const neighborIds = useMemo(() => {
    const ids = new Set<string>();
    if (!selectedNode) return ids;

    processedData.links.forEach((link) => {
      if (link.source === selectedNode.id) ids.add(link.target);
      if (link.target === selectedNode.id) ids.add(link.source);
    });

    return ids;
  }, [processedData.links, selectedNode]);

  useEffect(() => {
    const graph = graphRef.current;
    if (!graph) return;

    graph.d3Force('charge')?.strength(-360);
    graph.d3Force('link')?.distance(88);
  }, [processedData]);

  useEffect(() => {
    const graph = graphRef.current;
    if (!graph || !selectedNode) return;
    const node = processedData.nodes.find((item) => item.id === selectedNode.id) as GraphNode & {
      x?: number;
      y?: number;
      z?: number;
    };
    if (!node || typeof node.x !== 'number' || typeof node.y !== 'number' || typeof node.z !== 'number') return;

    const distance = 180;
    const distRatio = 1 + distance / Math.hypot(node.x, node.y, node.z);
    graph.cameraPosition(
      { x: node.x * distRatio, y: node.y * distRatio, z: node.z * distRatio },
      { x: node.x, y: node.y, z: node.z },
      900
    );
  }, [processedData.nodes, selectedNode]);

  const nodeThreeObject = useCallback(
    (node: GraphNode) => {
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(selectedNode?.id === node.id ? 7 : 5, 16, 16),
        new THREE.MeshBasicMaterial({
          color:
            selectedNode && node.id !== selectedNode.id && !neighborIds.has(node.id)
              ? '#293245'
              : colors[node.group] || '#cbd5e1',
        })
      );
      return sphere;
    },
    [neighborIds, selectedNode]
  );

  const handleZoom = useCallback((ratio: number) => {
    const graph = graphRef.current;
    if (!graph) return;
    const camera = graph.camera();
    const controls = graph.controls();
    if (!camera || !controls) return;
    const direction = camera.position.clone().normalize();
    camera.position.copy(direction.multiplyScalar(camera.position.length() * ratio));
    controls.update();
  }, []);

  const resetView = useCallback(() => {
    graphRef.current?.zoomToFit(600, 60);
    onClearSelection();
  }, [onClearSelection]);

  return (
    <div ref={containerRef} className="relative h-[520px] overflow-hidden rounded-[28px] border border-white/10 bg-[#09111F]">
      <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 overflow-hidden rounded-full border border-white/10 bg-black/40 backdrop-blur-md">
        <button type="button" onClick={() => handleZoom(1.2)} className="px-4 py-2 text-white transition hover:bg-white/10">
          -
        </button>
        <button type="button" onClick={resetView} className="border-x border-white/10 px-4 py-2 text-white transition hover:bg-white/10">
          Reset
        </button>
        <button type="button" onClick={() => handleZoom(0.82)} className="px-4 py-2 text-white transition hover:bg-white/10">
          +
        </button>
      </div>

      <ForceGraph3D
        ref={graphRef}
        graphData={processedData}
        width={dimensions.width}
        height={dimensions.height}
        backgroundColor="#09111F"
        nodeThreeObject={nodeThreeObject as any}
        nodeLabel={(node) => {
          const item = node as GraphNode;
          return `${item.name}${item.handle ? ` (@${item.handle})` : ''}`;
        }}
        linkColor={() => (selectedNode ? 'rgba(125,211,252,0.35)' : 'rgba(255,255,255,0.08)')}
        linkWidth={selectedNode ? 1.4 : 0.8}
        linkOpacity={1}
        enableNodeDrag
        onNodeClick={(node) => onNodeClick(node as GraphNode)}
        onNodeDragEnd={(node: any) => {
          node.fx = node.x;
          node.fy = node.y;
          node.fz = node.z;
        }}
      />
    </div>
  );
}
