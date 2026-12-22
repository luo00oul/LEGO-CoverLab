import {useEffect, useMemo, useState} from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FastForward,
  Pause,
  Play,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import {
  SAMPLE_EDGES,
  SAMPLE_VERTICES,
  TEACHING_EDGES,
  TEACHING_VERTICES,
} from '../../data/problemData';
import {runBranchAndBound} from '../../utils/branchAndBound';
import {GraphCanvas} from '../GraphCanvas';
import {LegoBrickHeader} from '../LegoBrickHeader';
import {PriorityQueuePanel} from '../PriorityQueuePanel';
import {SearchTreeCanvas} from '../SearchTreeCanvas';

export function AlgorithmChapter() {
  const [dataset, setDataset] = useState<'teaching' | 'textbook'>('textbook');
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState<number>(1100);

  const vertices = dataset === 'teaching' ? TEACHING_VERTICES : SAMPLE_VERTICES;
  const edges = dataset === 'teaching' ? TEACHING_EDGES : SAMPLE_EDGES;

  const steps = useMemo(
    () => runBranchAndBound(vertices, edges),
    [vertices, edges],
  );

  const safeIdx = Math.min(stepIdx, steps.length - 1);
  const step = steps[safeIdx];
  const activeNode =
    step.activeNodeId !== null
      ? step.nodes.find((n) => n.id === step.activeNodeId) ?? null
      : null;

  useEffect(() => {
    if (!isPlaying) return;
    if (safeIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(steps.length - 1, prev + 1));
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, safeIdx, steps.length, speedMs]);

  const switchDataset = (next: 'teaching' | 'textbook') => {
    setIsPlaying(false);
    setDataset(next);
    setStepIdx(0);
  };

  const graphDecisions =
    step.phase === 'complete' && step.bestSolution
      ? step.bestSolution.map((v) => (v === 1 ? 1 : 0) as 0 | 1)
      : activeNode?.decisions ?? new Array(vertices.length + 1).fill(-1);

  const decidingVertexId =
    step.phase === 'expand' && activeNode && activeNode.depth < vertices.length
      ? activeNode.depth + 1
      : null;

  const phaseBannerStyle =
    step.phase === 'solution' || step.phase === 'complete'
      ? 'bg-[#e5f3ea] border-[#25262a] text-[#1e613d] shadow-[3px_3px_0_#25262a]'
      : step.phase === 'prune_bound_terminate'
      ? 'bg-[#f6c823] border-[#25262a] text-[#25262a] shadow-[3px_3px_0_#25262a]'
      : 'bg-[#FFFFFF] border-[#25262a] text-[#25262a] shadow-[3px_3px_0_#25262a]';

  const selectedIds = step.bestSolution
    ? step.bestSolution
        .map((v, i) => (i >= 1 && v === 1 ? i : null))
        .filter((v): v is number => v !== null)
    : [];
  const weightFormula =
    selectedIds.length > 0
      ? `${selectedIds.map((id) => vertices.find((v) => v.id === id)?.weight ?? 0).join(' + ')} = ${step.bestCost}`
      : '0';

  return (
    <div className="space-y-3.5">
      {/* Compact Header + Dataset Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold text-[#2f79c3]">05 · 动态算法演示</p>
          <h2 className="text-xl sm:text-2xl font-black text-[#25262a]">
            原图 · 子集树 · 优先队列三区同步演示
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => switchDataset('teaching')}
            className={`brick-btn px-3.5 py-1.5 text-xs sm:text-sm ${
              dataset === 'teaching' ? 'brick-btn-yellow' : 'brick-btn-neutral'
            }`}
          >
            教学样例 (5点5边)
          </button>
          <button
            type="button"
            onClick={() => switchDataset('textbook')}
            className={`brick-btn px-3.5 py-1.5 text-xs sm:text-sm ${
              dataset === 'textbook' ? 'brick-btn-blue' : 'brick-btn-neutral'
            }`}
          >
            教材样例 (7点7边)
          </button>
        </div>
      </div>

      {/* 3 Synchronized Panels (Tree occupies largest middle space!) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        {/* Left: Original Weighted Undirected Graph (3 cols) */}
        <div className="lg:col-span-3 brick-panel overflow-hidden flex flex-col">
          <LegoBrickHeader
            color="green"
            title="赋权无向图"
            studCount={2}
            compact
            right={
              decidingVertexId !== null && (
                <span className="text-[11px] font-bold text-[#e74636]">
                  v{decidingVertexId}
                </span>
              )
            }
          />
          <div className="p-3 flex-1 flex flex-col justify-between gap-2.5">
            <GraphCanvas
              vertices={vertices}
              edges={edges}
              mode="bnb"
              decisions={graphDecisions}
              decidingVertexId={decidingVertexId}
              violatedEdge={step.highlightedEdge}
            />

            <div className="space-y-2 pt-1.5 border-t-2 border-slate-100">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10.5px] font-bold text-slate-700">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#35925b] border border-[#25262a]" /> 已选
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#fce7e5] border border-[#a62824]" /> 排除
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-white border border-[#25262a]" /> 未决
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#f6c823] border border-[#1c508d]" /> 当前
                </span>
              </div>

              <div className="rounded-lg bg-[#e9e4d7] border-2 border-[#25262a] px-2.5 py-1.5 text-[11px] font-mono font-bold text-[#25262a] tabular-nums space-y-0.5">
                <div>x = ({graphDecisions.slice(1).map((d) => (d === -1 ? '?' : d)).join(', ')})</div>
                <div className="text-[#2f79c3]">
                  当前费用 C = {step.phase === 'complete' ? step.bestCost : activeNode?.cost ?? 0}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Center: Dynamic Search Tree (6 cols — largest!) */}
        <div className="lg:col-span-6 brick-panel overflow-hidden flex flex-col">
          <LegoBrickHeader color="blue" title="动态解空间树（子集树）" studCount={4} compact />
          <div className="p-3 flex-1 flex flex-col">
            <SearchTreeCanvas
              nodes={step.nodes}
              activeNodeId={step.activeNodeId}
              bestLeafId={step.bestLeafId}
              nextExpandId={step.nextExpandId}
              pushedNodeIds={step.pushedNodeIds}
              isComplete={step.phase === 'complete'}
            />
          </div>
        </div>

        {/* Right: Priority Queue & Real-Time State (3 cols) */}
        <div className="lg:col-span-3 brick-panel overflow-hidden flex flex-col">
          <LegoBrickHeader color="yellow" title="优先队列与状态" studCount={2} compact />
          <div className="p-3 flex-1 flex flex-col">
            <PriorityQueuePanel
              nodes={step.nodes}
              queueIds={step.queueIds}
              bestCost={step.bestCost}
              pushedNodeIds={step.pushedNodeIds}
              poppedNodeId={step.poppedNodeId}
              stats={step.stats}
            />
          </div>
        </div>
      </div>

      {/* Final Result Summary Strip */}
      {step.phase === 'complete' && (
        <div className="rounded-xl border-2 border-[#25262a] bg-[#35925b] text-white px-4 py-2.5 shadow-[3px_3px_0_#25262a] flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm font-bold">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#f6c823] shrink-0" />
            <span>
              U = {'{'}
              {selectedIds.join(', ')}
              {'}'} · x = ({step.bestSolution?.slice(1).join(', ')})
            </span>
          </div>
          <div className="font-mono font-black text-[#f6c823] tabular-nums">
            最小费用：{weightFormula}
          </div>
        </div>
      )}

      {/* Bottom Unified Playback Control Bar + Step Explanation */}
      <div className={`rounded-xl border-2 px-4 py-3 space-y-2.5 ${phaseBannerStyle}`}>
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((i) => Math.max(0, i - 1));
              }}
              disabled={safeIdx === 0}
              className="brick-btn brick-btn-neutral px-3 py-1.5 text-xs sm:text-sm"
            >
              <ChevronLeft className="w-4 h-4" />
              上一步
            </button>
            <button
              type="button"
              onClick={() => {
                if (safeIdx >= steps.length - 1) setStepIdx(0);
                setIsPlaying((p) => !p);
              }}
              className={`brick-btn px-3.5 py-1.5 text-xs sm:text-sm ${
                isPlaying ? 'brick-btn-yellow' : 'brick-btn-blue'
              }`}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isPlaying ? '暂停' : '自动播放'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((i) => Math.min(steps.length - 1, i + 1));
              }}
              disabled={safeIdx === steps.length - 1}
              className="brick-btn brick-btn-neutral px-3 py-1.5 text-xs sm:text-sm"
            >
              下一步
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(0);
              }}
              className="brick-btn brick-btn-neutral px-2.5 py-1.5 text-xs sm:text-sm"
            >
              <RotateCcw className="w-4 h-4" />
              重置
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(steps.length - 1);
              }}
              className="brick-btn brick-btn-green px-3 py-1.5 text-xs sm:text-sm"
            >
              <FastForward className="w-4 h-4" />
              直接结果
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-0.5 p-0.5 bg-white/90 rounded-lg border-2 border-[#25262a] text-xs font-bold">
              {[
                {label: '慢', ms: 1700},
                {label: '常', ms: 1100},
                {label: '快', ms: 550},
              ].map((opt) => (
                <button
                  key={opt.ms}
                  type="button"
                  onClick={() => setSpeedMs(opt.ms)}
                  className={`px-2 py-0.5 rounded cursor-pointer ${
                    speedMs === opt.ms
                      ? 'bg-[#f6c823] text-[#25262a]'
                      : 'text-slate-600'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <input
              type="range"
              min={0}
              max={steps.length - 1}
              value={safeIdx}
              onChange={(e) => {
                setIsPlaying(false);
                setStepIdx(Number(e.target.value));
              }}
              aria-label="步骤进度条"
              className="w-28 sm:w-40 accent-[#2f79c3] cursor-pointer"
            />
            <span className="font-mono text-xs font-black tabular-nums bg-[#25262a] text-[#f6c823] px-2 py-1 rounded-md">
              {safeIdx + 1}/{steps.length}
            </span>
          </div>
        </div>

        <div className="pt-1 border-t border-black/10 text-xs sm:text-sm leading-relaxed">
          <strong className="font-black mr-2">{step.title}：</strong>
          <span className="font-medium">{step.explanation}</span>
        </div>
      </div>
    </div>
  );
}
