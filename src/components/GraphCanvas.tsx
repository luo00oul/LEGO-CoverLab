import {useState} from 'react';
import type {GraphEdge, GraphVertex} from '../data/problemData';
import type {Decision} from '../utils/branchAndBound';

interface GraphCanvasProps {
  vertices: GraphVertex[];
  edges: GraphEdge[];
  mode: 'city' | 'model' | 'interactive' | 'bnb' | 'matching';
  selectedIds?: Set<number>;
  onToggleVertex?: (id: number) => void;
  decisions?: Decision[];
  decidingVertexId?: number | null;
  violatedEdge?: [number, number] | null;
  matchedEdges?: GraphEdge[];
  showCityOverlay?: boolean;
  /** Show LEGO cameras on selected vertices (e.g. Chapter 03 interactive challenge) */
  showCameras?: boolean;
  /** Highlight incident edges when hovering vertices */
  enableHoverHighlight?: boolean;
  /** Highlight high-weight vertices (e.g. w=100) subtly */
  highlightHighWeight?: boolean;
  className?: string;
}

function isSameEdge(a: GraphEdge, b: [number, number]): boolean {
  return (a.u === b[0] && a.v === b[1]) || (a.u === b[1] && a.v === b[0]);
}

/** Cute molded LEGO camera brick perched above an intersection */
function LegoCamera({x, y, active}: {x: number; y: number; active: boolean}) {
  return (
    <g
      transform={`translate(${x - 13}, ${y - 44})`}
      className="pointer-events-none transition-transform duration-200"
    >
      <rect x="10.5" y="14" width="5" height="7" fill="#25262a" />
      <rect
        x="1"
        y="3"
        width="24"
        height="13"
        rx="3"
        fill={active ? '#35925b' : '#25262a'}
        stroke="#0F172A"
        strokeWidth="2"
      />
      <rect
        x="8"
        y="0"
        width="10"
        height="3.5"
        rx="1.5"
        fill={active ? '#35925b' : '#334155'}
        stroke="#0F172A"
        strokeWidth="1.5"
      />
      <circle cx="13" cy="9.5" r="4" fill="#f6c823" stroke="#0F172A" strokeWidth="1.5" />
      <circle cx="11.8" cy="8.3" r="1.2" fill="#FFFFFF" />
    </g>
  );
}

/** Molded 2x2 / 3x2 LEGO city block drawn in top-down 3D stud style */
function CityLegoBlock({
  x,
  y,
  w,
  h,
  top,
  side,
  label,
  cols,
  rows,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  top: string;
  side: string;
  label: string;
  cols: number;
  rows: number;
}) {
  const studGapX = w / (cols + 1);
  const studGapY = h / (rows + 1);
  return (
    <g>
      <rect
        x={x}
        y={y + 6}
        width={w}
        height={h}
        rx="7"
        fill={side}
        stroke="#25262a"
        strokeWidth="2"
      />
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="7"
        fill={top}
        stroke="#25262a"
        strokeWidth="2"
      />
      {Array.from({length: rows}).map((_, r) =>
        Array.from({length: cols}).map((__, c) => {
          const cx = x + studGapX * (c + 1);
          const cy = y + studGapY * (r + 1);
          return (
            <g key={`${r}-${c}`}>
              <circle cx={cx} cy={cy + 1.5} r="4.4" fill={side} stroke="#25262a" strokeWidth="1.1" />
              <circle cx={cx} cy={cy} r="4.4" fill={top} stroke="#25262a" strokeWidth="1.1" />
              <circle cx={cx - 1.3} cy={cy - 1.3} r="1.3" fill="rgba(255,255,255,0.55)" />
            </g>
          );
        }),
      )}
      <text
        x={x + w / 2}
        y={y + h + 19}
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill="#25262a"
      >
        {label}
      </text>
    </g>
  );
}

export function GraphCanvas({
  vertices,
  edges,
  mode,
  selectedIds,
  onToggleVertex,
  decisions,
  decidingVertexId = null,
  violatedEdge = null,
  matchedEdges = [],
  showCityOverlay = false,
  showCameras = false,
  enableHoverHighlight = false,
  highlightHighWeight = true,
  className = '',
}: GraphCanvasProps) {
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const vertexMap = new Map(vertices.map((v) => [v.id, v]));

  const getVertexState = (id: number): 'selected' | 'excluded' | 'undecided' => {
    if (mode === 'interactive') {
      return selectedIds?.has(id) ? 'selected' : 'undecided';
    }
    if (mode === 'bnb' && decisions) {
      if (decisions[id] === 1) return 'selected';
      if (decisions[id] === 0) return 'excluded';
      return 'undecided';
    }
    if (mode === 'city' && selectedIds?.has(id)) {
      return 'selected';
    }
    return 'undecided';
  };

  const patternId = showCityOverlay && mode === 'city' ? 'lego-city-studs' : 'lego-gray-studs';

  return (
    <svg
      viewBox={mode === 'bnb' ? (vertices.length === 5 ? '36 36 446 308' : '32 8 514 366') : '0 0 560 358'}
      className={`${mode === "bnb" ? "step-graph" : ""} w-full h-auto select-none ${className}`}
      role="img"
      aria-label="最小权顶点覆盖乐高积木无向图"
    >
      <defs>
        <pattern
          id="lego-gray-studs"
          width="20"
          height="20"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="10" cy="10" r="2.2" fill="rgba(166, 156, 134, 0.55)" />
        </pattern>
        <pattern
          id="lego-city-studs"
          width="22"
          height="22"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="11" cy="11" r="2.4" fill="rgba(166, 156, 134, 0.6)" />
        </pattern>
      </defs>

      {/* Baseplate */}
      <rect
        x="4"
        y="4"
        width="552"
        height="350"
        rx="10"
        fill="#e9e4d7"
        stroke="#25262a"
        strokeWidth="2.5"
      />
      <rect
        x="5"
        y="5"
        width="550"
        height="348"
        rx="9"
        fill={`url(#${patternId})`}
      />

      {/* City modular LEGO blocks */}
      {mode === 'city' && showCityOverlay && (
        <g>
          <CityLegoBlock
            x={20}
            y={168}
            w={58}
            h={48}
            top="#f6c823"
            side="#b2820d"
            label="乐高商店"
            cols={2}
            rows={2}
          />
          <CityLegoBlock
            x={276}
            y={28}
            w={78}
            h={48}
            top="#2f79c3"
            side="#1c508d"
            label="办公大楼"
            cols={3}
            rows={2}
          />
          <CityLegoBlock
            x={434}
            y={50}
            w={82}
            h={48}
            top="#e74636"
            side="#a62824"
            label="住宅小区"
            cols={3}
            rows={2}
          />
          <CityLegoBlock
            x={432}
            y={270}
            w={84}
            h={44}
            top="#35925b"
            side="#1e613d"
            label="公园绿地"
            cols={3}
            rows={2}
          />
        </g>
      )}

      {/* Edges */}
      <g>
        {edges.map((edge) => {
          const a = vertexMap.get(edge.u)!;
          const b = vertexMap.get(edge.v)!;
          const stateA = getVertexState(edge.u);
          const stateB = getVertexState(edge.v);
          const isCovered = stateA === 'selected' || stateB === 'selected';
          const isViolated = violatedEdge ? isSameEdge(edge, violatedEdge) : false;
          const isBothExcluded = stateA === 'excluded' && stateB === 'excluded';
          const isIncidentHovered =
            enableHoverHighlight &&
            hoveredId !== null &&
            (edge.u === hoveredId || edge.v === hoveredId);
          const isDimmedByHover =
            enableHoverHighlight && hoveredId !== null && !isIncidentHovered;
          const isMatched =
            mode === 'matching' &&
            matchedEdges.some(
              (m) =>
                (m.u === edge.u && m.v === edge.v) ||
                (m.u === edge.v && m.v === edge.u),
            );

          let stroke = '#64748B';
          let strokeWidth = 7;
          let dashArray: string | undefined;
          let outerOutline = '#25262a';

          if (mode === 'city' && showCityOverlay) {
            stroke = isCovered ? '#35925b' : '#475569';
            strokeWidth = 14;
            outerOutline = '#25262a';
          } else if (mode === 'city') {
            stroke = isCovered ? '#35925b' : '#64748B';
            strokeWidth = isCovered ? 8 : 6;
            outerOutline = isCovered ? '#1e613d' : '#25262a';
          } else if (mode === 'interactive') {
            if (isCovered) {
              stroke = '#35925b';
              outerOutline = '#1e613d';
              strokeWidth = 8;
            } else {
              stroke = '#e74636';
              outerOutline = '#FFFFFF';
              strokeWidth = 4.5;
              dashArray = '10 7';
            }
          } else if (mode === 'bnb') {
            if (isViolated || isBothExcluded) {
              stroke = '#e74636';
              outerOutline = '#FFFFFF';
              strokeWidth = 6.5;
              dashArray = '8 6';
            } else if (isCovered) {
              stroke = '#35925b';
              outerOutline = '#1e613d';
              strokeWidth = 8;
            } else {
              stroke = '#ce4a51';
              outerOutline = '#fff';
              strokeWidth = 5;
            }
          } else if (mode === 'matching') {
            if (isMatched) {
              stroke = '#2f79c3';
              outerOutline = '#1c508d';
              strokeWidth = 9;
            } else {
              stroke = '#94A3B8';
              outerOutline = 'transparent';
              strokeWidth = 3.5;
              dashArray = '6 6';
            }
          }

          if (isIncidentHovered) {
            stroke = '#f6c823';
            outerOutline = '#25262a';
            strokeWidth = 10;
          }

          const midX = (a.x + b.x) / 2;
          const midY = (a.y + b.y) / 2;

          return (
            <g
              key={`${edge.u}-${edge.v}`}
              opacity={isDimmedByHover ? 0.35 : 1}
              className="transition-opacity duration-150"
            >
              {outerOutline !== 'transparent' && (
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={outerOutline}
                  strokeWidth={strokeWidth + 4}
                  strokeLinecap="round"
                  strokeDasharray={dashArray}
                />
              )}
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={stroke}
                strokeWidth={strokeWidth}
                strokeDasharray={dashArray}
                strokeLinecap="round"
                className="transition-colors duration-200"
              />
              {mode === 'city' && showCityOverlay && (
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="#f6c823"
                  strokeWidth={2}
                  strokeDasharray="7 7"
                />
              )}

              {mode === 'interactive' && (
                <g transform={`translate(${midX}, ${midY})`}>
                  <rect x="-12" y="-10" width="24" height="22" rx="6" fill="#25262a" />
                  <rect
                    x="-12"
                    y="-12"
                    width="24"
                    height="22"
                    rx="6"
                    fill={isCovered ? '#35925b' : '#e74636'}
                    stroke="#25262a"
                    strokeWidth="2"
                  />
                  <text
                    textAnchor="middle"
                    y="3"
                    fontSize="12"
                    fontWeight="900"
                    fill="#FFFFFF"
                  >
                    {isCovered ? '✓' : '!'}
                  </text>
                </g>
              )}

              {(isViolated || (mode === 'bnb' && isBothExcluded)) && (
                <g transform={`translate(${midX}, ${midY})`}>
                  <rect x="-24" y="-9" width="48" height="22" rx="6" fill="#7F1D1D" />
                  <rect
                    x="-24"
                    y="-12"
                    width="48"
                    height="22"
                    rx="6"
                    fill="#e74636"
                    stroke="#25262a"
                    strokeWidth="2"
                  />
                  <text
                    textAnchor="middle"
                    y="3.5"
                    fontSize="11"
                    fontWeight="800"
                    fill="#FFFFFF"
                  >
                    冲突!
                  </text>
                </g>
              )}

              {mode === 'matching' && isMatched && (
                <g transform={`translate(${midX}, ${midY})`}>
                  <rect x="-25" y="-9" width="50" height="22" rx="6" fill="#1c508d" />
                  <rect
                    x="-25"
                    y="-12"
                    width="50"
                    height="22"
                    rx="6"
                    fill="#2f79c3"
                    stroke="#25262a"
                    strokeWidth="2"
                  />
                  <text
                    textAnchor="middle"
                    y="3.5"
                    fontSize="12"
                    fontWeight="800"
                    fill="#f6c823"
                    className="font-mono"
                  >
                    +{Math.min(a.weight, b.weight)}
                  </text>
                </g>
              )}

              {mode === 'city' && showCityOverlay && edge.street && (
                <g transform={`translate(${midX + (isSameEdge(edge, [6, 7]) ? 55 : 0)}, ${midY - 12})`}>
                  <rect
                    x="-25"
                    y="-9"
                    width="50"
                    height="18"
                    rx="4"
                    fill="#FFFFFF"
                    stroke="#25262a"
                    strokeWidth="1.6"
                  />
                  <text
                    textAnchor="middle"
                    y="3.5"
                    fontSize="10"
                    fontWeight="800"
                    fill="#25262a"
                  >
                    {edge.street}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </g>

      {/* Vertices */}
      <g>
        {vertices.map((v) => {
          const state = getVertexState(v.id);
          const isDeciding = mode === 'bnb' && decidingVertexId === v.id;
          const isInteractive = mode === 'interactive' && Boolean(onToggleVertex);
          const isHovered = enableHoverHighlight && hoveredId === v.id;

          let side = '#94A3B8';
          let top = '#FFFFFF';
          let rim = '#25262a';
          let textColor = '#25262a';
          let tagBg = '#f6c823';
          let tagText = '#25262a';

          if (state === 'selected') {
            side = '#1e613d';
            top = '#35925b';
            textColor = '#FFFFFF';
            tagBg = '#f6c823';
            tagText = '#25262a';
          } else if (state === 'excluded') {
            side = '#FCA5A5';
            top = '#fce7e5';
            rim = '#a62824';
            textColor = '#a62824';
            tagBg = '#e74636';
            tagText = '#FFFFFF';
          } else if (isDeciding) {
            side = '#b2820d';
            top = '#f6c823';
            rim = '#1c508d';
            textColor = '#25262a';
            tagBg = '#2f79c3';
            tagText = '#FFFFFF';
          } else if (
            highlightHighWeight &&
            v.weight >= 100 &&
            (mode === 'model' || mode === 'city' || mode === 'interactive')
          ) {
            side = '#a62824';
            top = '#e74636';
            textColor = '#FFFFFF';
            tagBg = '#f6c823';
            tagText = '#25262a';
          } else if (v.weight >= 10 && mode === 'model') {
            side = '#b2820d';
            top = '#f6c823';
            textColor = '#25262a';
            tagBg = '#FFFFFF';
            tagText = '#25262a';
          } else if (mode === 'model') {
            side = '#1c508d';
            top = '#2f79c3';
            textColor = '#FFFFFF';
            tagBg = '#f6c823';
            tagText = '#25262a';
          }

          if (mode === 'bnb') {
            tagBg = '#fff';
            tagText = '#20262f';
            if (isDeciding) rim = '#967000';
          }
          const radius = mode === 'bnb' ? 31 : 26;

          return (
            <g
              key={v.id}
              transform={`translate(${v.x}, ${v.y})`}
              onMouseEnter={() => enableHoverHighlight && setHoveredId(v.id)}
              onMouseLeave={() => enableHoverHighlight && setHoveredId(null)}
              onClick={isInteractive ? () => onToggleVertex?.(v.id) : undefined}
              onKeyDown={
                isInteractive
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onToggleVertex?.(v.id);
                      }
                    }
                  : undefined
              }
              tabIndex={isInteractive ? 0 : undefined}
              role={isInteractive ? 'button' : undefined}
              aria-pressed={isInteractive ? state === 'selected' : undefined}
              aria-label={`顶点 v${v.id}，权值 ${v.weight}，${
                state === 'selected' ? '已选择' : state === 'excluded' ? '已排除' : '未选择'
              }`}
              className={
                isInteractive
                  ? 'cursor-pointer focus:outline-none group'
                  : enableHoverHighlight
                  ? 'cursor-pointer'
                  : undefined
              }
            >
              {(isDeciding || isHovered) && (
                <circle
                  r={radius + 10}
                  fill="rgba(255,213,0,0.32)"
                  stroke="#2f79c3"
                  strokeWidth="3.5"
                  strokeDasharray="7 5"
                />
              )}

              <circle cy="6" r={radius} fill={side} stroke={rim} strokeWidth="2.5" />
              <circle
                r={radius}
                fill={top}
                stroke={rim}
                strokeWidth="2.5"
                className={
                  isInteractive
                    ? 'transition-transform duration-150 group-hover:-translate-y-0.5'
                    : 'transition-colors duration-200'
                }
              />
              <circle
                r={radius - 5.5}
                fill="none"
                stroke={textColor === '#FFFFFF' ? 'rgba(255,255,255,0.3)' : 'rgba(23,30,43,0.16)'}
                strokeWidth="2"
              />
              <path
                d={`M ${-radius * 0.52} ${-radius * 0.35} A ${radius * 0.65} ${radius * 0.65} 0 0 1 ${radius * 0.1} ${-radius * 0.72}`}
                fill="none"
                stroke="rgba(255,255,255,0.55)"
                strokeWidth="2.8"
                strokeLinecap="round"
              />

              <text
                textAnchor="middle"
                y={mode === 'bnb' ? 9 : 6}
                fontSize={mode === 'bnb' ? '25' : '18'}
                fontWeight="900"
                fill={textColor}
                className="font-display tabular-nums"
              >
                {mode === 'city' && showCityOverlay ? v.id : `v${v.id}`}
              </text>

              {state === 'excluded' && (
                <g transform={`translate(${radius - 2}, ${-radius + 2})`}>
                  <circle cy="2" r="9.5" fill="#7F1D1D" stroke="#25262a" strokeWidth="1.5" />
                  <circle r="9.5" fill="#e74636" stroke="#25262a" strokeWidth="1.8" />
                  <text textAnchor="middle" y="4" fontSize="12" fontWeight="900" fill="#FFFFFF">
                    ×
                  </text>
                </g>
              )}

              {state === 'selected' && !showCameras && mode !== 'city' && (
                <g transform={`translate(${radius - 2}, ${-radius + 2})`}>
                  <circle cy="2" r="9.5" fill="#b2820d" stroke="#25262a" strokeWidth="1.5" />
                  <circle r="9.5" fill="#f6c823" stroke="#25262a" strokeWidth="1.8" />
                  <text textAnchor="middle" y="4" fontSize="11.5" fontWeight="900" fill="#25262a">
                    1
                  </text>
                </g>
              )}

              {/* Weight tag tile */}
              <g transform={`translate(0, ${radius + (mode === "bnb" ? 24 : 14)}) scale(${mode === "bnb" ? 1.82 : 1})`}>
                <rect
                  x={v.weight >= 100 ? -28 : -23}
                  y="-8"
                  width={v.weight >= 100 ? 56 : 46}
                  height="21"
                  rx="5"
                  fill="#25262a"
                />
                <rect
                  x={v.weight >= 100 ? -28 : -23}
                  y="-11"
                  width={v.weight >= 100 ? 56 : 46}
                  height="21"
                  rx="5"
                  fill={tagBg}
                  stroke="#25262a"
                  strokeWidth="2"
                />
                <text
                  textAnchor="middle"
                  y="3.5"
                  fontSize="11.5"
                  fontWeight="800"
                  fill={tagText}
                  className="font-mono tabular-nums"
                >
                  w={v.weight}
                </text>
              </g>

              {/* Show LEGO camera above selected vertices in Challenge or City mode */}
              {(showCameras || (mode === 'city' && showCityOverlay)) && state === 'selected' && (
                <LegoCamera x={0} y={-6} active />
              )}

              {mode === 'city' && showCityOverlay && v.landmark && (
                <text
                  textAnchor="middle"
                  x={v.id === 7 ? -55 : 0} y={v.id === 7 ? 4 : radius + 37}
                  fontSize="11"
                  fontWeight="800"
                  fill="#25262a"
                >
                  {v.landmark}
                </text>
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
}
