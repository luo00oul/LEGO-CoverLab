import {useMemo, useRef, useState} from 'react';
import {Maximize2, Minimize2, RotateCcw, ZoomIn, ZoomOut} from 'lucide-react';
import {getPathToRoot, type SearchTreeNode} from '../utils/branchAndBound';

interface SearchTreeCanvasProps {
  nodes: SearchTreeNode[];
  activeNodeId: number | null;
  bestLeafId: number | null;
  nextExpandId: number | null;
  pushedNodeIds: number[];
  isComplete: boolean;
  onSelectNode?: (node: SearchTreeNode | null) => void;
}

interface PositionedNode {
  node: SearchTreeNode;
  x: number;
  y: number;
}

const X_GAP = 84;
const Y_GAP = 100;
const NODE_W = 74;
const NODE_H = 48;

export function SearchTreeCanvas({
  nodes,
  activeNodeId,
  bestLeafId,
  nextExpandId,
  pushedNodeIds,
  isComplete,
  onSelectNode,
}: SearchTreeCanvasProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({x: 0, y: 0});
  const [hidePruned, setHidePruned] = useState(false);
  const [inspected, setInspected] = useState<SearchTreeNode | null>(null);
  const draggingRef = useRef<{startX: number; startY: number; origX: number; origY: number} | null>(null);

  const visibleNodes = useMemo(() => {
    if (!hidePruned) return nodes;
    return nodes.filter(
      (n) =>
        n.id === 0 ||
        n.id === activeNodeId ||
        (n.status !== 'pruned_infeasible' && n.status !== 'pruned_bound'),
    );
  }, [nodes, hidePruned, activeNodeId]);

  const {positioned, edges, viewBoxW, viewBoxH} = useMemo(() => {
    const childrenMap = new Map<number, SearchTreeNode[]>();
    const nodeMap = new Map<number, SearchTreeNode>();
    for (const n of visibleNodes) {
      nodeMap.set(n.id, n);
      if (n.parentId !== null) {
        const list = childrenMap.get(n.parentId) ?? [];
        list.push(n);
        childrenMap.set(n.parentId, list);
      }
    }

    for (const [, list] of childrenMap) {
      list.sort((a, b) => (a.choice === 'include' ? -1 : 1) - (b.choice === 'include' ? -1 : 1));
    }

    // Lay out each depth in branch order. A finished leaf uses no space
    // on subsequent rows. Keep parents near the centre of their children.
    const rows: PositionedNode[][] = [];
    const posList: PositionedNode[] = [];
    const visit = (node: SearchTreeNode) => {
      const p = {node, x: 0, y: node.depth * Y_GAP + 52};
      (rows[node.depth] ??= []).push(p);
      posList.push(p);
      for (const child of childrenMap.get(node.id) ?? []) visit(child);
    };
    const root = nodeMap.get(0);
    if (root) visit(root);
    const maxDepth = Math.max(0, rows.length - 1);
    const half = Math.max(190, ...rows.map(row => row.length * X_GAP / 2 + 4));
    const lookup = new Map(posList.map(p => [p.node.id, p]));
    for (let depth = maxDepth; depth >= 0; depth--) {
      const row = rows[depth] ?? [];
      let left = 44;
      row.forEach((p, i) => {
        const children = childrenMap.get(p.node.id) ?? [];
        const ideal = children.length
          ? children.reduce((sum, child) => sum + lookup.get(child.id)!.x, 0) / children.length
          : half + (i - (row.length - 1) / 2) * X_GAP;
        const right = half * 2 - 44 - (row.length - 1 - i) * X_GAP;
        p.x = depth === 0 ? half : Math.max(left, Math.min(ideal, right));
        left = p.x + X_GAP;
      });
    }
    const posMap = new Map(posList.map((p) => [p.node.id, p]));
    const edgeList: Array<{parent: PositionedNode; child: PositionedNode}> = [];
    for (const p of posList) {
      if (p.node.parentId !== null) {
        const parent = posMap.get(p.node.parentId);
        if (parent) edgeList.push({parent, child: p});
      }
    }

    return {
      positioned: posList,
      edges: edgeList,
      viewBoxW: half * 2,
      viewBoxH: Math.max(260, maxDepth * Y_GAP + 108),
    };
  }, [visibleNodes]);

  const optimalPath = useMemo(
    () => (isComplete || bestLeafId !== null ? getPathToRoot(nodes, bestLeafId) : new Set<number>()),
    [nodes, bestLeafId, isComplete],
  );
  const activePath = useMemo(
    () => getPathToRoot(nodes, activeNodeId),
    [nodes, activeNodeId],
  );
  const pushedSet = useMemo(() => new Set(pushedNodeIds), [pushedNodeIds]);

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    draggingRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingRef.current) return;
    setPan({
      x: draggingRef.current.origX + (e.clientX - draggingRef.current.startX),
      y: draggingRef.current.origY + (e.clientY - draggingRef.current.startY),
    });
  };

  const handlePointerUp = () => {
    draggingRef.current = null;
  };

  const resetView = () => {
    setZoom(1);
    setPan({x: 0, y: 0});
  };

  return (
    <div className="relative flex flex-col h-full min-h-[380px]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b-2 border-slate-200">
        <div className="flex items-center gap-2 text-xs text-slate-700">
          <span className="font-extrabold">左=1 / 右=0 · 点击结点查看详情</span>
          <span className="tabular-nums font-mono text-slate-500">
            {visibleNodes.length}/{nodes.length}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setHidePruned((p) => !p)}
            className={`px-2.5 py-1 text-xs font-bold rounded-md border-2 border-[#25262a] transition-colors whitespace-nowrap shrink-0 flex items-center gap-1 cursor-pointer ${
              hidePruned
                ? 'bg-blue-700 text-white'
                : 'bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            {hidePruned ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
            {hidePruned ? '展开剪枝' : '隐藏剪枝'}
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.15).toFixed(2)))}
            className="p-1.5 rounded-md border-2 border-[#25262a] bg-white hover:bg-slate-50 text-slate-800 cursor-pointer"
            aria-label="缩小搜索树"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-xs font-mono font-bold tabular-nums text-slate-700 w-10 text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.2, +(z + 0.15).toFixed(2)))}
            className="p-1.5 rounded-md border-2 border-[#25262a] bg-white hover:bg-slate-50 text-slate-800 cursor-pointer"
            aria-label="放大搜索树"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={resetView}
            className="p-1.5 rounded-md border-2 border-[#25262a] bg-white hover:bg-slate-50 text-slate-800 cursor-pointer"
            aria-label="重置视图"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Studded LEGO Sand Baseplate Viewport */}
      <div className="relative flex-1 overflow-hidden rounded-[10px] border-2 border-[#25262a] bg-gray-50 cursor-grab active:cursor-grabbing tree-stage min-h-[345px]">
        <svg
          style={{minHeight: Math.min(632, Math.max(345, viewBoxH * 0.79))}}
          viewBox={`0 0 ${viewBoxW} ${viewBoxH}`}
          className="w-full h-full"
          preserveAspectRatio="xMidYMin meet"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onClick={() => {
            setInspected(null);
            onSelectNode?.(null);
          }}
        >
          <defs>
            <pattern id="tree-studs" width="18" height="18" patternUnits="userSpaceOnUse">
              <circle cx="9" cy="9" r="1.8" fill="rgba(166, 156, 134, 0.55)" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="#f7f8fa" />

          <g
            transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}
            style={{transformOrigin: 'center top'}}
          >
            {edges.map(({parent, child}) => {
              const onOptPath =
                isComplete && optimalPath.has(parent.node.id) && optimalPath.has(child.node.id);
              const onActivePath =
                !isComplete && activePath.has(parent.node.id) && activePath.has(child.node.id);
              const isPruned =
                child.node.status === 'pruned_infeasible' ||
                child.node.status === 'pruned_bound';

              let stroke = '#64748B';
              let strokeWidth = 2.6;
              let dashArray: string | undefined;

              if (onOptPath) {
                stroke = '#197348';
                strokeWidth = 5;
              } else if (onActivePath) {
                stroke = '#485463';
                strokeWidth = 4;
              } else if (isPruned) {
                stroke = '#bd343b';
                strokeWidth = 2.2;
                dashArray = '5 3';
              }

              const mx = parent.x + (child.x - parent.x) * 0.32;
              const my = (parent.y + child.y) / 2 - 12;

              return (
                <g key={`${parent.node.id}-${child.node.id}`}>
                  <line
                    x1={parent.x}
                    y1={parent.y + NODE_H / 2}
                    x2={child.x}
                    y2={child.y - NODE_H / 2 - 4}
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                    strokeDasharray={dashArray}
                    strokeLinecap="round"
                  />
                  <rect
                    x={mx - 10}
                    y={my - 9.5}
                    width="20"
                    height="19"
                    rx="4"
                    fill="#FFFFFF"
                    stroke="#25262a"
                    strokeWidth="1.5"
                  />
                  <text
                    x={mx}
                    y={my + 5}
                    textAnchor="middle"
                    fontSize="18"
                    fontWeight="800"
                    fill={child.node.choice === 'include' ? '#485463' : '#64748B'}
                    className="font-mono"
                  >
                    {child.node.choice === 'include' ? '1' : '0'}
                  </text>
                </g>
              );
            })}

            {positioned.map(({node, x, y}) => {
              const isExpanding = node.id === activeNodeId && !isComplete;
              const isNext = node.id === nextExpandId && !isComplete;
              const isOpt = optimalPath.has(node.id) && (isComplete || node.status === 'best_leaf');
              const isBestLeaf = node.id === bestLeafId;
              const isJustPushed = pushedSet.has(node.id);
              const isInspected = inspected?.id === node.id;

              let bg = '#FFFFFF';
              let side = '#94A3B8';
              let text = '#25262a';
              let subText = '#485463';
              let tag = '';
              let tagBg = '#485463';
              let tagText = '#FFFFFF';

              if (isBestLeaf || (isOpt && isComplete)) {
                bg = '#197348';
                side = '#1e613d';
                text = '#FFFFFF';
                subText = '#fff';
                if (isBestLeaf) {
                  tag = '最优解';
                  tagBg = '#fff';
                  tagText = '#25262a';
                }
              } else if (node.status === 'pruned_infeasible') {
                bg = '#bd343b';
                side = '#a62824';
                text = '#FFFFFF';
                subText = '#FFE4E6';
                tag = '不可行';
                tagBg = '#7F1D1D';
              } else if (node.status === 'pruned_bound') {
                bg = '#bd343b';
                side = '#a62824';
                text = '#FFFFFF';
                subText = '#fff';
                tag = '限界剪';
                tagBg = '#7F1D1D';
              } else if (isExpanding) {
                bg = '#f6c823';
                side = '#b2820d';
                text = '#25262a';
                subText = '#26313d';
                tag = '扩展中';
                tagBg = '#485463';
              } else if (isNext || node.status === 'queued') {
                bg = isJustPushed ? '#606c79' : '#485463';
                side = '#26313d';
                text = '#FFFFFF';
                subText = '#fff';
                if (isNext) {
                  tag = '队首';
                  tagBg = '#fff';
                  tagText = '#25262a';
                }
              } else if (node.status === 'expanded') {
                bg = '#CBD5E1';
                side = '#64748B';
                text = '#25262a';
                subText = '#334155';
              }

              return (
                <g
                  key={node.id}
                  transform={`translate(${x}, ${y})`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setInspected(node);
                    onSelectNode?.(node);
                  }}
                  className="cursor-pointer"
                >
                  {isInspected && (
                    <rect
                      x={-NODE_W / 2 - 4}
                      y={-NODE_H / 2 - 9}
                      width={NODE_W + 8}
                      height={NODE_H + 18}
                      rx="9"
                      fill="none"
                      stroke="#25262a"
                      strokeWidth="2.5"
                      strokeDasharray="4 3"
                    />
                  )}
                  <rect
                    x={-16}
                    y={-NODE_H / 2 - 5}
                    width={11}
                    height={6}
                    rx="2"
                    fill={bg}
                    stroke="#25262a"
                    strokeWidth="1.6"
                  />
                  <rect
                    x={5}
                    y={-NODE_H / 2 - 5}
                    width={11}
                    height={6}
                    rx="2"
                    fill={bg}
                    stroke="#25262a"
                    strokeWidth="1.6"
                  />
                  <rect
                    x={-NODE_W / 2}
                    y={-NODE_H / 2 + 4.5}
                    width={NODE_W}
                    height={NODE_H}
                    rx="6"
                    fill={side}
                    stroke="#25262a"
                    strokeWidth="2"
                  />
                  <rect
                    x={-NODE_W / 2}
                    y={-NODE_H / 2}
                    width={NODE_W}
                    height={NODE_H}
                    rx="6"
                    fill={bg}
                    stroke="#25262a"
                    strokeWidth="2"
                  />
                  <text
                    textAnchor="middle"
                    y="-5"
                    fontSize="17"
                    fontWeight="900"
                    fill={text}
                    className="font-mono tabular-nums"
                  >
                    N{node.id} {node.depth === 0 ? '' : `·${node.choice === 'include' ? '1' : '0'}`}
                  </text>
                  <text
                    textAnchor="middle"
                    y="16"
                    fontSize="19"
                    fontWeight="900"
                    fill={subText}
                    className="font-mono tabular-nums"
                  >
                    C={node.cost}
                  </text>
                  {tag && (
                    <g transform={`translate(0, ${-NODE_H / 2 - 14})`}>
                      <rect
                        x="-30"
                        y="-10"
                        width="60"
                        height="20"
                        rx="4"
                        fill={tagBg}
                        stroke="#25262a"
                        strokeWidth="1.2"
                      />
                      <text
                        textAnchor="middle"
                        y="5"
                        fontSize="18"
                        fontWeight="800"
                        fill={tagText}
                      >
                        {tag}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        {inspected && (
          <div className="absolute bottom-2.5 left-2.5 right-2.5 sm:right-auto sm:max-w-[320px] bg-white border-2 border-[#25262a] rounded-lg px-3 py-2 text-xs shadow-[3px_3px_0_#25262a]">
            <div className="flex items-center justify-between gap-4 font-extrabold text-slate-900 mb-0.5">
              <span>
                结点 N{inspected.id} ·{' '}
                {inspected.depth === 0
                  ? '根结点'
                  : `深度 ${inspected.depth} (x${inspected.vertexId}=${inspected.choice === 'include' ? 1 : 0})`}
              </span>
              <span className="font-mono tabular-nums text-[#485463]">
                LB={inspected.cost}
              </span>
            </div>
            <div className="font-mono tabular-nums text-slate-700">
              x = ({inspected.decisions.slice(1).map((d) => (d === -1 ? '?' : d)).join(', ')})
            </div>
            {inspected.pruneReason && (
              <div className="mt-1 font-bold text-[#bd343b]">
                剪枝原因：{inspected.pruneReason}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Prompt-aligned node color legend */}
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 pt-2 text-[11px] font-bold text-slate-700">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-[#485463] border border-[#25262a]" /> 等待扩展
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-[#f6c823] border border-[#25262a]" /> 正在扩展
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-[#197348] border border-[#25262a]" /> 最优解
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-[#bd343b] border border-[#25262a]" /> 被剪枝
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-[#CBD5E1] border border-[#25262a]" /> 已处理
        </span>
      </div>
    </div>
  );
}
