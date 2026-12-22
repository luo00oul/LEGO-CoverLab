import type {SearchTreeNode} from '../utils/branchAndBound';

interface PriorityQueuePanelProps {
  nodes: SearchTreeNode[];
  queueIds: number[];
  bestCost: number;
  pushedNodeIds: number[];
  poppedNodeId: number | null;
  stats: {
    generated: number;
    expanded: number;
    feasiblePruned: number;
    boundPruned: number;
  };
}

export function PriorityQueuePanel({
  nodes,
  queueIds,
  bestCost,
  pushedNodeIds,
  poppedNodeId,
  stats,
}: PriorityQueuePanelProps) {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const pushedSet = new Set(pushedNodeIds);
  const poppedNode = poppedNodeId !== null ? nodeMap.get(poppedNodeId) : null;

  return (
    <div className="flex flex-col h-full min-h-[380px]">
      {/* Current Best Brick Readout */}
      <div className="rounded-[10px] border-2 border-[#25262a] bg-[#35925b] text-white px-3.5 py-2.5 mb-3 flex items-center justify-between gap-2 shadow-[3px_3px_0_#25262a]">
        <div>
          <div className="text-[11px] font-bold text-white/85">当前最优 (UB)</div>
          <div className="text-3xl font-extrabold font-mono tabular-nums leading-tight text-[#f6c823]">
            {bestCost === Infinity ? '∞' : bestCost}
          </div>
        </div>
        <div className="text-right text-xs text-white/90 tabular-nums space-y-0.5">
          <div>生成 <strong className="font-mono text-white">{stats.generated}</strong></div>
          <div>剪枝 <strong className="font-mono text-[#f6c823]">{stats.feasiblePruned + stats.boundPruned}</strong></div>
        </div>
      </div>

      {/* Just-popped brick notification */}
      {poppedNode && (
        <div className="mb-2.5 px-3 py-1.5 rounded-[7px] bg-[#2f79c3] border-2 border-[#25262a] text-white text-xs flex items-center justify-between gap-2 shadow-[2px_2px_0_#25262a]">
          <span className="font-bold truncate">
            出队 N{poppedNode.id}{' '}
            {poppedNode.depth === 0
              ? 'Root'
              : `v${poppedNode.vertexId}=${poppedNode.choice === 'include' ? 1 : 0}`}
          </span>
          <span className="font-mono font-extrabold tabular-nums text-[#f6c823] shrink-0">
            LB={poppedNode.cost}
          </span>
        </div>
      )}

      {/* Queue header */}
      <div className="flex items-center justify-between text-xs text-[#53535a] pb-1.5 mb-2 border-b-2 border-[#25262a]/15">
        <span className="font-extrabold text-[#25262a]">堆内活结点（小根堆）</span>
        <span className="tabular-nums font-mono font-bold text-[#2f79c3]">{queueIds.length} 个</span>
      </div>

      {/* Stacked LEGO brick queue blocks */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[310px] pt-1">
        {queueIds.length === 0 ? (
          <div className="h-32 flex flex-col items-center justify-center rounded-[10px] border-2 border-dashed border-[#25262a]/40 bg-[#f7f4ec] text-[#53535a] text-sm text-center px-3">
            <span className="font-extrabold text-[#25262a]">队列已清空</span>
            <span className="text-xs mt-1">所有活结点已扩展或剪枝</span>
          </div>
        ) : (
          queueIds.map((id, idx) => {
            const node = nodeMap.get(id);
            if (!node) return null;
            const isHead = idx === 0;
            const isNew = pushedSet.has(id);
            const willPrune = bestCost !== Infinity && node.cost >= bestCost;

            let cardCls = 'bg-[#fffdf8] border-[#25262a] text-[#25262a] shadow-[2px_2px_0_#25262a]';
            let lbCls = 'text-[#2f79c3]';
            if (willPrune) {
              cardCls = 'bg-[#e74636] border-[#25262a] text-white shadow-[2px_2px_0_#25262a]';
              lbCls = 'text-[#f6c823]';
            } else if (isHead) {
              cardCls = 'bg-[#f6c823] border-[#25262a] text-[#2b271e] shadow-[2px_2px_0_#25262a]';
              lbCls = 'text-[#25262a]';
            } else if (isNew) {
              cardCls = 'bg-[#f7f4ec] border-[#2f79c3] text-[#25262a] shadow-[2px_2px_0_#2f79c3]';
              lbCls = 'text-[#2f79c3]';
            }

            return (
              <div
                key={id}
                className={`relative rounded-[7px] border-2 px-2.5 py-2 flex items-center justify-between gap-2 transition-colors duration-150 ${cardCls}`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold">
                    <span className="font-mono tabular-nums">N{node.id}</span>
                    <span className="truncate">
                      {node.depth === 0
                        ? '根结点'
                        : `L${node.depth}·x${node.vertexId}=${node.choice === 'include' ? 1 : 0}`}
                    </span>
                    {isHead && (
                      <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#25262a] text-[#f6c823] shrink-0">
                        队首
                      </span>
                    )}
                    {!isHead && isNew && (
                      <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#35925b] text-white shrink-0">
                        新入队
                      </span>
                    )}
                    {willPrune && (
                      <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#25262a] text-white shrink-0">
                        ≥UB
                      </span>
                    )}
                  </div>
                  <div className="text-[10.5px] font-mono font-semibold tabular-nums mt-0.5 truncate opacity-80">
                    [{node.decisions
                      .slice(1)
                      .map((d) => (d === -1 ? '·' : d))
                      .join('')}]
                  </div>
                </div>
                <div className={`font-mono font-bold text-sm tabular-nums shrink-0 ${lbCls}`}>
                  LB={node.cost}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Compact pruning counters */}
      <div className="mt-3 pt-2.5 border-t-2 border-[#25262a]/15 grid grid-cols-2 gap-2 text-xs font-bold">
        <div className="rounded-[7px] bg-[#e74636] border-2 border-[#25262a] text-white px-2.5 py-1.5 flex items-center justify-between shadow-[2px_2px_0_#25262a]">
          <span>可行剪枝</span>
          <span className="font-mono font-bold tabular-nums text-[#f6c823]">
            {stats.feasiblePruned}
          </span>
        </div>
        <div className="rounded-[7px] bg-[#f6c823] border-2 border-[#25262a] text-[#2b271e] px-2.5 py-1.5 flex items-center justify-between shadow-[2px_2px_0_#25262a]">
          <span>最优剪枝</span>
          <span className="font-mono font-bold tabular-nums">
            {stats.boundPruned}
          </span>
        </div>
      </div>
    </div>
  );
}
