import type {GraphEdge, GraphVertex} from '../data/problemData';

export type Decision = -1 | 0 | 1; // -1: 未决策, 0: 不选, 1: 选择

export type TreeNodeStatus =
  | 'queued'
  | 'expanding'
  | 'expanded'
  | 'pruned_infeasible'
  | 'pruned_bound'
  | 'feasible_leaf'
  | 'best_leaf';

export interface SearchTreeNode {
  id: number;
  parentId: number | null;
  depth: number;
  vertexId: number;
  choice: 'root' | 'include' | 'exclude';
  decisions: Decision[]; // 1-indexed length n+1
  cost: number;
  status: TreeNodeStatus;
  pruneReason?: string;
  violatedEdge?: [number, number];
}

export type StepPhase =
  | 'init'
  | 'expand'
  | 'solution'
  | 'prune_bound_terminate'
  | 'complete';

export interface AlgorithmStep {
  index: number;
  phase: StepPhase;
  title: string;
  explanation: string;
  activeNodeId: number | null;
  poppedNodeId: number | null;
  pushedNodeIds: number[];
  prunedNodeIds: number[];
  highlightedEdge: [number, number] | null;
  nodes: SearchTreeNode[];
  queueIds: number[];
  bestCost: number;
  bestSolution: number[] | null;
  bestLeafId: number | null;
  nextExpandId: number | null;
  stats: {
    generated: number;
    expanded: number;
    feasiblePruned: number;
    boundPruned: number;
  };
}

/** Check if any edge has both endpoints already excluded (x=0). */
function findViolatedEdge(
  decisions: Decision[],
  edges: GraphEdge[],
): [number, number] | null {
  for (const edge of edges) {
    if (decisions[edge.u] === 0 && decisions[edge.v] === 0) {
      return [edge.u, edge.v];
    }
  }
  return null;
}

/** Min-priority queue comparator: cost ASC, depth DESC, include before exclude, id ASC */
function compareQueueNodes(a: SearchTreeNode, b: SearchTreeNode): number {
  if (a.cost !== b.cost) return a.cost - b.cost;
  if (a.depth !== b.depth) return b.depth - a.depth;
  if (a.choice !== b.choice) {
    return a.choice === 'include' ? -1 : 1;
  }
  return a.id - b.id;
}

function cloneNodes(nodes: SearchTreeNode[]): SearchTreeNode[] {
  return nodes.map((n) => ({
    ...n,
    decisions: [...n.decisions],
    violatedEdge: n.violatedEdge ? [n.violatedEdge[0], n.violatedEdge[1]] : undefined,
  }));
}

function formatDecisionVector(decisions: Decision[], n: number): string {
  const parts: string[] = [];
  for (let i = 1; i <= n; i++) {
    parts.push(decisions[i] === -1 ? '?' : String(decisions[i]));
  }
  return `(${parts.join(', ')})`;
}

/**
 * 真实的优先队列式分支限界法执行引擎，逐步记录完整搜索树与优先队列快照。
 */
export function runBranchAndBound(
  vertices: GraphVertex[],
  edges: GraphEdge[],
): AlgorithmStep[] {
  const n = vertices.length;
  const maxId = Math.max(0, ...vertices.map((v) => v.id));
  const weights: number[] = new Array(maxId + 1).fill(0);
  for (const v of vertices) {
    weights[v.id] = v.weight;
  }

  const steps: AlgorithmStep[] = [];
  const allNodes: SearchTreeNode[] = [];
  let queue: SearchTreeNode[] = [];
  let nextId = 0;

  let bestCost = Infinity;
  let bestSolution: number[] | null = null;
  let bestLeafId: number | null = null;

  let expandedCount = 0;
  let feasiblePrunedCount = 0;
  let boundPrunedCount = 0;

  const sortQueue = () => {
    queue.sort(compareQueueNodes);
  };

  // Edge case: 0 vertices
  if (n === 0) {
    steps.push({
      index: 0,
      phase: 'complete',
      title: '空图：最优费用 0',
      explanation: '图中无顶点与边，最优覆盖为空集，费用为 0。',
      activeNodeId: null,
      poppedNodeId: null,
      pushedNodeIds: [],
      prunedNodeIds: [],
      highlightedEdge: null,
      nodes: [],
      queueIds: [],
      bestCost: 0,
      bestSolution: [0],
      bestLeafId: null,
      nextExpandId: null,
      stats: {generated: 0, expanded: 0, feasiblePruned: 0, boundPruned: 0},
    });
    return steps;
  }

  // Step 0: Initialize root node
  const root: SearchTreeNode = {
    id: nextId++,
    parentId: null,
    depth: 0,
    vertexId: 0,
    choice: 'root',
    decisions: new Array<Decision>(n + 1).fill(-1),
    cost: 0,
    status: 'queued',
  };
  allNodes.push(root);
  queue.push(root);
  sortQueue();

  steps.push({
    index: 0,
    phase: 'init',
    title: '初始化：根结点 N0 入队',
    explanation: `创建子集树根结点 N0（尚未决策任何顶点，下界 LB = 0），加入最小优先队列，初始上界 UB = ∞。`,
    activeNodeId: root.id,
    poppedNodeId: null,
    pushedNodeIds: [root.id],
    prunedNodeIds: [],
    highlightedEdge: null,
    nodes: cloneNodes(allNodes),
    queueIds: queue.map((q) => q.id),
    bestCost,
    bestSolution: null,
    bestLeafId: null,
    nextExpandId: queue[0]?.id ?? null,
    stats: {
      generated: allNodes.length,
      expanded: expandedCount,
      feasiblePruned: feasiblePrunedCount,
      boundPruned: boundPrunedCount,
    },
  });

  while (queue.length > 0) {
    sortQueue();
    const current = queue.shift()!;
    const poppedId = current.id;

    // Optimality pruning termination: heap head LB >= UB
    if (current.cost >= bestCost) {
      const prunedIds: number[] = [current.id];
      current.status = 'pruned_bound';
      current.pruneReason = `LB=${current.cost} ≥ UB=${bestCost}`;
      boundPrunedCount++;

      for (const rem of queue) {
        rem.status = 'pruned_bound';
        rem.pruneReason = `LB=${rem.cost} ≥ UB=${bestCost}`;
        prunedIds.push(rem.id);
        boundPrunedCount++;
      }
      const remainingCount = queue.length;
      queue = [];

      steps.push({
        index: steps.length,
        phase: 'prune_bound_terminate',
        title: `最优性剪枝：队列终止`,
        explanation: `取出队首结点 N${current.id}，当前下界 LB = ${current.cost} 不小于当前最优费用 UB = ${bestCost}。队内其余 ${remainingCount} 个活结点下界均 ≥ ${current.cost}，全部执行最优性剪枝！`,
        activeNodeId: current.id,
        poppedNodeId: poppedId,
        pushedNodeIds: [],
        prunedNodeIds: prunedIds,
        highlightedEdge: null,
        nodes: cloneNodes(allNodes),
        queueIds: [],
        bestCost,
        bestSolution: bestSolution ? [...bestSolution] : null,
        bestLeafId,
        nextExpandId: null,
        stats: {
          generated: allNodes.length,
          expanded: expandedCount,
          feasiblePruned: feasiblePrunedCount,
          boundPruned: boundPrunedCount,
        },
      });
      break;
    }

    current.status = 'expanding';
    expandedCount++;
    const nextV = current.depth + 1;
    const pushedIds: number[] = [];
    const prunedIds: number[] = [];
    let highlightedEdge: [number, number] | null = null;
    let phase: StepPhase = 'expand';
    const notes: string[] = [];

    // Left child: x[nextV] = 1 (include)
    const leftDecisions = [...current.decisions] as Decision[];
    leftDecisions[nextV] = 1;
    const leftCost = current.cost + weights[nextV];
    const leftNode: SearchTreeNode = {
      id: nextId++,
      parentId: current.id,
      depth: nextV,
      vertexId: nextV,
      choice: 'include',
      decisions: leftDecisions,
      cost: leftCost,
      status: 'queued',
    };
    allNodes.push(leftNode);

    if (leftCost >= bestCost) {
      leftNode.status = 'pruned_bound';
      leftNode.pruneReason = `LB=${leftCost} ≥ UB=${bestCost}`;
      prunedIds.push(leftNode.id);
      boundPrunedCount++;
      notes.push(`选择顶点 ${nextV} 后费用 ${leftCost} ≥ UB=${bestCost}，执行最优性剪枝`);
    } else if (nextV === n) {
      const violated = findViolatedEdge(leftDecisions, edges);
      if (!violated) {
        if (bestLeafId !== null) allNodes[bestLeafId].status = 'feasible_leaf';
        bestCost = leftCost;
        bestSolution = leftDecisions.map((d) => (d === 1 ? 1 : 0));
        bestLeafId = leftNode.id;
        leftNode.status = 'best_leaf';
        phase = 'solution';
        notes.push(
          `选择顶点 ${nextV} 到达叶结点并覆盖全部边，发现更优可行解！更新 UB = ${bestCost}`,
        );
      } else {
        leftNode.status = 'pruned_infeasible';
        leftNode.violatedEdge = violated;
        leftNode.pruneReason = `边 (${violated[0]},${violated[1]}) 未覆盖`;
        prunedIds.push(leftNode.id);
        feasiblePrunedCount++;
        highlightedEdge = violated;
      }
    } else {
      queue.push(leftNode);
      pushedIds.push(leftNode.id);
      notes.push(`选择顶点 ${nextV}（N${leftNode.id}，费用 ${current.cost} → ${leftCost}）入队`);
    }

    // Right child: x[nextV] = 0 (exclude)
    const rightDecisions = [...current.decisions] as Decision[];
    rightDecisions[nextV] = 0;
    const rightCost = current.cost;
    const rightNode: SearchTreeNode = {
      id: nextId++,
      parentId: current.id,
      depth: nextV,
      vertexId: nextV,
      choice: 'exclude',
      decisions: rightDecisions,
      cost: rightCost,
      status: 'queued',
    };
    allNodes.push(rightNode);

    const violated = findViolatedEdge(rightDecisions, edges);
    if (violated) {
      rightNode.status = 'pruned_infeasible';
      rightNode.violatedEdge = violated;
      rightNode.pruneReason = `边 (${violated[0]},${violated[1]}) 两端均为 0`;
      prunedIds.push(rightNode.id);
      feasiblePrunedCount++;
      highlightedEdge = violated;
      notes.push(
        `排除顶点 ${nextV} 后顶点 ${violated[0]} 与 ${violated[1]} 均未选择，边 (${violated[0]},${violated[1]}) 无法覆盖，执行可行性剪枝`,
      );
    } else if (nextV === n) {
      if (rightCost < bestCost) {
        if (bestLeafId !== null) allNodes[bestLeafId].status = 'feasible_leaf';
        bestCost = rightCost;
        bestSolution = rightDecisions.map((d) => (d === 1 ? 1 : 0));
        bestLeafId = rightNode.id;
        rightNode.status = 'best_leaf';
        phase = 'solution';
        notes.push(`不选顶点 ${nextV} 到达合法叶结点，更新最优费用 UB = ${bestCost}`);
      } else {
        rightNode.status = 'pruned_bound';
        rightNode.pruneReason = `LB=${rightCost} ≥ UB=${bestCost}`;
        prunedIds.push(rightNode.id);
        boundPrunedCount++;
        notes.push(`不选顶点 ${nextV} 费用 ${rightCost} ≥ ${bestCost}，剪枝`);
      }
    } else {
      queue.push(rightNode);
      pushedIds.push(rightNode.id);
      notes.push(`不选顶点 ${nextV}（N${rightNode.id}，费用保持 ${rightCost}）入队`);
    }

    sortQueue();

    const title =
      phase === 'solution'
        ? `发现更优可行解：费用 ${bestCost}`
        : `取出 N${current.id}，决策顶点 v${nextV}（w=${weights[nextV]}）`;

    steps.push({
      index: steps.length,
      phase,
      title,
      explanation: `取出优先队列中下界最小的结点 N${current.id}（${formatDecisionVector(current.decisions, n)}，LB = ${current.cost}）：${notes.join('；')}。`,
      activeNodeId: current.id,
      poppedNodeId: poppedId,
      pushedNodeIds: pushedIds,
      prunedNodeIds: prunedIds,
      highlightedEdge,
      nodes: cloneNodes(allNodes),
      queueIds: queue.map((q) => q.id),
      bestCost,
      bestSolution: bestSolution ? [...bestSolution] : null,
      bestLeafId,
      nextExpandId: queue[0]?.id ?? null,
      stats: {
        generated: allNodes.length,
        expanded: expandedCount,
        feasiblePruned: feasiblePrunedCount,
        boundPruned: boundPrunedCount,
      },
    });

    current.status = 'expanded';
  }

  const selectedIds = bestSolution
    ? bestSolution
        .map((val, idx) => (idx >= 1 && val === 1 ? idx : null))
        .filter((v): v is number => v !== null)
    : [];
  const costFormula =
    selectedIds.length > 0
      ? `${selectedIds.map((id) => weights[id]).join(' + ')} = ${bestCost}`
      : '0';

  steps.push({
    index: steps.length,
    phase: 'complete',
    title: `求解完成：最小权值之和 = ${bestCost}`,
    explanation: `共生成 ${allNodes.length} 个结点（完整子集树 ${Math.pow(2, n + 1) - 1} 个），扩展 ${expandedCount} 个，可行性剪枝 ${feasiblePrunedCount} 个，最优性剪枝 ${boundPrunedCount} 个。最优集合 U = {${selectedIds.join(', ')}}，费用 ${costFormula}。`,
    activeNodeId: bestLeafId,
    poppedNodeId: null,
    pushedNodeIds: [],
    prunedNodeIds: [],
    highlightedEdge: null,
    nodes: cloneNodes(allNodes),
    queueIds: [],
    bestCost,
    bestSolution: bestSolution ? [...bestSolution] : null,
    bestLeafId,
    nextExpandId: null,
    stats: {
      generated: allNodes.length,
      expanded: expandedCount,
      feasiblePruned: feasiblePrunedCount,
      boundPruned: boundPrunedCount,
    },
  });

  return steps;
}

/** Collect ancestor chain IDs from root to a given node ID (inclusive). */
export function getPathToRoot(
  nodes: SearchTreeNode[],
  nodeId: number | null,
): Set<number> {
  const path = new Set<number>();
  if (nodeId === null) return path;
  const map = new Map(nodes.map((n) => [n.id, n]));
  let cur = map.get(nodeId);
  while (cur) {
    path.add(cur.id);
    if (cur.parentId === null) break;
    cur = map.get(cur.parentId);
  }
  return path;
}

/** Brute-force verification helper for the exact optimum of small graphs. */
export function verifyExactOptimal(
  vertices: GraphVertex[],
  edges: GraphEdge[],
): {bestCost: number; bestVector: number[]; solutionCount: number} {
  const n = vertices.length;
  const w = new Array(n + 1).fill(0);
  for (const v of vertices) w[v.id] = v.weight;

  let bestCost = Infinity;
  let bestVector: number[] = [];
  let solutionCount = 0;

  for (let mask = 0; mask < 1 << n; mask++) {
    let ok = true;
    for (const e of edges) {
      const hasU = (mask >> (e.u - 1)) & 1;
      const hasV = (mask >> (e.v - 1)) & 1;
      if (!hasU && !hasV) {
        ok = false;
        break;
      }
    }
    if (!ok) continue;

    let cost = 0;
    const vec = [0];
    for (let i = 1; i <= n; i++) {
      const bit = (mask >> (i - 1)) & 1;
      vec.push(bit);
      if (bit) cost += w[i];
    }
    if (cost < bestCost) {
      bestCost = cost;
      bestVector = vec;
      solutionCount = 1;
    } else if (cost === bestCost) {
      solutionCount++;
    }
  }

  return {bestCost, bestVector, solutionCount};
}

/** Greedy maximal matching lower bound for the Extension thinking panel. */
export function computeMatchingLowerBound(
  vertices: GraphVertex[],
  edges: GraphEdge[],
): {matchedEdges: GraphEdge[]; bound: number} {
  const w = new Array(vertices.length + 1).fill(0);
  for (const v of vertices) w[v.id] = v.weight;

  const used = new Set<number>();
  const matchedEdges: GraphEdge[] = [];
  const sorted = [...edges].sort(
    (a, b) => Math.min(w[b.u], w[b.v]) - Math.min(w[a.u], w[a.v]),
  );

  for (const e of sorted) {
    if (!used.has(e.u) && !used.has(e.v)) {
      used.add(e.u);
      used.add(e.v);
      matchedEdges.push(e);
    }
  }

  const bound = matchedEdges.reduce(
    (sum, e) => sum + Math.min(w[e.u], w[e.v]),
    0,
  );
  return {matchedEdges, bound};
}
