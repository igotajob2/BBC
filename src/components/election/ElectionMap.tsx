import { useEffect, useRef, useState } from 'react';
import { US_STATES, getStatusColor } from '@/lib/us-states';
import { assetUrl } from '@/lib/assetUrl';

interface StateResult {
  state_code: string;
  winning_party: string | null;
  status: string;
  electoral_votes: number;
  margin: number;
  total_votes: number;
  reporting_percentage: number;
}

interface ElectionMapProps {
  stateResults: StateResult[];
  onStateClick?: (stateCode: string) => void;
  selectedState?: string | null;
}

export function ElectionMap({ stateResults, onStateClick, selectedState }: ElectionMapProps) {
  const svgRef = useRef<HTMLDivElement>(null);
  const [hoveredState, setHoveredState] = useState<string | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const [svgLoaded, setSvgLoaded] = useState(false);

  useEffect(() => {
    const loadSvg = async () => {
      try {
        const response = await fetch(assetUrl('/images/us-map.svg'));
        const svgText = await response.text();
        if (svgRef.current) {
          svgRef.current.innerHTML = svgText;
          const svg = svgRef.current.querySelector('svg');
          if (svg) {
            svg.setAttribute('width', '100%');
            svg.setAttribute('height', '100%');
            svg.style.maxHeight = '500px';
          }
          setSvgLoaded(true);
        }
      } catch (e) {
        console.error('Failed to load US map SVG:', e);
      }
    };
    loadSvg();
  }, []);

  useEffect(() => {
    if (!svgLoaded || !svgRef.current) return;

    const paths = svgRef.current.querySelectorAll('path[data-id]');
    paths.forEach((path) => {
      const stateCode = path.getAttribute('data-id');
      if (!stateCode) return;

      const result = stateResults.find(r => r.state_code === stateCode);
      const fillColor = result?.winning_party
        ? getStatusColor(result.status, result.winning_party)
        : '#e5e7eb';

      (path as SVGPathElement).style.fill = fillColor;
      (path as SVGPathElement).style.stroke = selectedState === stateCode ? 'hsl(var(--primary))' : '#fff';
      (path as SVGPathElement).style.strokeWidth = selectedState === stateCode ? '3' : '1';
      (path as SVGPathElement).style.cursor = 'pointer';
      (path as SVGPathElement).style.transition = 'fill 0.2s, stroke 0.2s';

      const handleMouseEnter = (e: MouseEvent) => {
        setHoveredState(stateCode);
        setTooltipPos({ x: e.clientX, y: e.clientY });
      };
      const handleMouseLeave = () => setHoveredState(null);
      const handleClick = () => onStateClick?.(stateCode);

      path.addEventListener('mouseenter', handleMouseEnter);
      path.addEventListener('mouseleave', handleMouseLeave);
      path.addEventListener('click', handleClick);
    });
  }, [svgLoaded, stateResults, selectedState, onStateClick]);

  const hoveredResult = hoveredState
    ? stateResults.find(r => r.state_code === hoveredState)
    : null;
  const hoveredStateName = hoveredState ? US_STATES[hoveredState]?.name : null;

  return (
    <div className="relative">
      <div ref={svgRef} className="w-full" />
      {hoveredState && hoveredStateName && (
        <div
          className="fixed z-50 bg-popover text-popover-foreground border border-border rounded-lg shadow-lg p-3 pointer-events-none text-sm"
          style={{ left: tooltipPos.x + 12, top: tooltipPos.y - 10 }}
        >
          <p className="font-bold">{hoveredStateName} ({hoveredState})</p>
          {hoveredResult ? (
            <>
              <p className="text-xs text-muted-foreground mt-1">
                Leading: <span className="font-semibold" style={{ color: hoveredResult.winning_party ? getStatusColor('called', hoveredResult.winning_party) : undefined }}>
                  {hoveredResult.winning_party || 'TBD'}
                </span>
              </p>
              <p className="text-xs text-muted-foreground">Status: {hoveredResult.status}</p>
              <p className="text-xs text-muted-foreground">Reporting: {hoveredResult.reporting_percentage}%</p>
            </>
          ) : (
            <p className="text-xs text-muted-foreground mt-1">No data available</p>
          )}
        </div>
      )}
    </div>
  );
}
