import React, { useMemo, useRef, useState, useEffect } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { CognitiveNode, CognitiveLink } from '../types';

interface CognitiveGraphProps {
  nodes: CognitiveNode[];
  links: CognitiveLink[];
}

export const CognitiveGraph: React.FC<CognitiveGraphProps> = ({ nodes, links }) => {
  const graphData = useMemo(() => ({ nodes, links }), [nodes, links]);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 600, height: 400 });
  const fgRef = useRef<any>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    
    const resizeObserver = new ResizeObserver(entries => {
      for (let entry of entries) {
        setDimensions({
          width: entry.contentRect.width,
          height: entry.contentRect.height
        });
      }
    });
    
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    if (fgRef.current) {
      fgRef.current.d3Force('charge')?.strength(-100);
      fgRef.current.d3Force('link')?.distance(30);
    }
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full bg-black/40 rounded-2xl border border-white/10 overflow-hidden relative">
      <div className="absolute top-4 left-4 z-10 text-[10px] font-mono text-white/40 uppercase tracking-widest">
        Neural Pulse Graph
      </div>
      <ForceGraph2D
        ref={fgRef}
        graphData={graphData}
        nodeLabel="label"
        nodeColor={(node: any) => {
          if (node.type === 'soul') return '#10b981';
          if (node.type === 'task') return '#3b82f6';
          return '#6b7280';
        }}
        nodeCanvasObject={(node: any, ctx, globalScale) => {
          const label = node.label;
          const fontSize = 12 / globalScale;
          ctx.font = `${fontSize}px Inter`;
          const textWidth = ctx.measureText(label).width;
          const bckgDimensions = [textWidth, fontSize].map(n => n + fontSize * 0.2);

          ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
          ctx.fillRect(node.x - bckgDimensions[0] / 2, node.y - bckgDimensions[1] / 2, bckgDimensions[0], bckgDimensions[1]);

          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = node.type === 'soul' ? '#10b981' : '#ffffff';
          ctx.fillText(label, node.x, node.y);

          node.__bckgDimensions = bckgDimensions;
        }}
        linkCanvasObject={(link: any, ctx, globalScale) => {
          const start = link.source;
          const end = link.target;
          if (!start || !end || typeof start !== 'object' || typeof end !== 'object') return;

          const time = Date.now() * 0.001;
          const dashOffset = -time * 20;

          ctx.beginPath();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
          ctx.setLineDash([5, 5]);
          ctx.lineDashOffset = dashOffset;
          ctx.moveTo(start.x, start.y);
          ctx.lineTo(end.x, end.y);
          ctx.stroke();
          ctx.setLineDash([]);
        }}
        backgroundColor="rgba(0,0,0,0)"
        width={dimensions.width}
        height={dimensions.height}
      />
    </div>
  );
};
