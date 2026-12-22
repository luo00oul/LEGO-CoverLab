import {useMemo, useState} from 'react';
import {motion, AnimatePresence} from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  RotateCcw,
  Send,
  Trophy,
  Undo2,
} from 'lucide-react';
import {GRAPH_PRESETS, type GraphPreset} from '../../data/problemData';
import {verifyExactOptimal} from '../../utils/branchAndBound';
import {GraphCanvas} from '../GraphCanvas';
import {LegoBrickHeader, LegoTopStuds} from '../LegoBrickHeader';

interface ChallengeChapterProps {
  onNext: () => void;
}

const CELEBRATION_BRICKS = [
  {x: -110, y: -38, color: '#f6c823', rot: -18},
  {x: -64, y: -56, color: '#2f79c3', rot: 22},
  {x: -18, y: -44, color: '#e74636', rot: -12},
  {x: 24, y: -58, color: '#35925b', rot: 16},
  {x: 72, y: -40, color: '#f6c823', rot: -24},
  {x: 112, y: -26, color: '#f6c823', rot: 14},
];

export function ChallengeChapter({onNext}: ChallengeChapterProps) {
  const [presetId, setPresetId] = useState<GraphPreset['id']>('textbook');
  const [history, setHistory] = useState<number[][]>([[]]);
  const [feedback, setFeedback] = useState<{
    kind: 'invalid' | 'suboptimal' | 'optimal';
    title: string;
    message: string;
  } | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [celebrateKey, setCelebrateKey] = useState(0);

  const preset = GRAPH_PRESETS.find((p) => p.id === presetId)!;
  const currentArr = history[history.length - 1];
  const selected = useMemo(() => new Set(currentArr), [currentArr]);

  // Compute exact optimum dynamically via real brute-force solver
  const optimal = useMemo(
    () => verifyExactOptimal(preset.vertices, preset.edges),
    [preset],
  );

  const stats = useMemo(() => {
    const selectedList = preset.vertices.filter((v) => selected.has(v.id));
    const totalCost = selectedList.reduce((acc, v) => acc + v.weight, 0);
    let covered = 0;
    const uncoveredEdges: string[] = [];
    for (const e of preset.edges) {
      if (selected.has(e.u) || selected.has(e.v)) {
        covered++;
      } else {
        uncoveredEdges.push(`(${e.u},${e.v})`);
      }
    }
    const vector = preset.vertices.map((v) => (selected.has(v.id) ? 1 : 0));
    const progress =
      preset.edges.length > 0
        ? Math.round((covered / preset.edges.length) * 100)
        : 100;
    return {
      selectedIds: selectedList.map((v) => v.id),
      vector,
      totalCost,
      covered,
      uncovered: preset.edges.length - covered,
      uncoveredEdges,
      progress,
      isValid: covered === preset.edges.length,
    };
  }, [preset, selected]);

  const switchPreset = (id: GraphPreset['id']) => {
    setPresetId(id);
    setHistory([[]]);
    setFeedback(null);
    setRevealed(false);
  };

  const handleToggle = (id: number) => {
    const next = new Set(currentArr);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setHistory((h) => [...h, Array.from(next).sort((a, b) => a - b)]);
    setFeedback(null);
  };

  const handleUndo = () => {
    if (history.length <= 1) return;
    setHistory((h) => h.slice(0, -1));
    setFeedback(null);
  };

  const handleClear = () => {
    setHistory([[]]);
    setFeedback(null);
    setRevealed(false);
  };

  const handleSubmit = () => {
    if (!stats.isValid) {
      setFeedback({
        kind: 'invalid',
        title: '方案尚不合法',
        message: `还有 ${stats.uncovered} 条边未被覆盖：${stats.uncoveredEdges.join('、')}。请点击相邻路口安装摄像头。`,
      });
      return;
    }
    setRevealed(true);
    if (stats.totalCost === optimal.bestCost) {
      setCelebrateKey((k) => k + 1);
      setFeedback({
        kind: 'optimal',
        title: '恭喜找到全局最优解！',
        message: `当前费用 ${stats.totalCost} 等于真实最优费用 ${optimal.bestCost}（差距 0），所有道路均已覆盖。`,
      });
    } else {
      setFeedback({
        kind: 'suboptimal',
        title: '方案合法，但还可以更省！',
        message: `当前费用 ${stats.totalCost}，全局最优费用为 ${optimal.bestCost}，差距 ${stats.totalCost - optimal.bestCost}。`,
      });
    }
  };

  const handleRevealOptimal = () => {
    const optIds: number[] = [];
    for (let i = 1; i <= preset.vertices.length; i++) {
      if (optimal.bestVector[i] === 1) optIds.push(i);
    }
    setHistory((h) => [...h, optIds]);
    setRevealed(true);
    setCelebrateKey((k) => k + 1);
    setFeedback({
      kind: 'optimal',
      title: `最优解：最小费用 ${optimal.bestCost}`,
      message: `集合 U = { ${optIds.join(', ')} }，向量 (${optimal.bestVector.slice(1).join(', ')})。面对更大规模的图，我们该如何系统搜索？`,
    });
  };

  return (
    <div className="space-y-5 relative">
      {/* Header + Preset Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-extrabold text-[#2f79c3]">03 · 互动挑战</p>
          <h2 className="text-2xl sm:text-3xl font-black text-[#25262a] mt-0.5">
            你能找到最低成本的监控方案吗？
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {GRAPH_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => switchPreset(p.id)}
              className={`brick-btn px-3 py-1.5 text-xs sm:text-sm ${
                presetId === p.id ? 'brick-btn-yellow' : 'brick-btn-neutral'
              }`}
            >
              {p.shortName}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Interactive Graph */}
        <div className="lg:col-span-7 flex flex-col">
          <LegoTopStuds color="blue" count={7} />
          <div className="brick-panel flex-1 overflow-hidden flex flex-col">
            <LegoBrickHeader
              color="blue"
              title={`${preset.name} · 点击顶点放置摄像头`}
              studCount={3}
              right={
                <span className="text-xs font-bold text-[#2f79c3]">
                  共 {Math.pow(2, preset.vertices.length)} 种选法
                </span>
              }
            />
            <div className="p-4 flex-1 flex flex-col justify-between gap-3 relative">
              <GraphCanvas
                vertices={preset.vertices}
                edges={preset.edges}
                mode="interactive"
                showCameras
                selectedIds={selected}
                onToggleVertex={handleToggle}
              />

              {/* Coverage Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-extrabold text-slate-700">
                  <span>道路覆盖进度</span>
                  <span className="font-mono tabular-nums text-[#35925b]">
                    {stats.covered} / {preset.edges.length}（{stats.progress}%）
                  </span>
                </div>
                <div className="h-3.5 rounded-full bg-[#e9e4d7] border-2 border-[#25262a] overflow-hidden">
                  <div
                    style={{width: `${stats.progress}%`}}
                    className={`h-full transition-all duration-200 ${
                      stats.isValid ? 'bg-[#35925b]' : 'bg-[#f6c823]'
                    }`}
                  />
                </div>
              </div>

              {/* Fun brick celebration burst */}
              <AnimatePresence>
                {celebrateKey > 0 && feedback?.kind === 'optimal' && (
                  <div
                    key={celebrateKey}
                    className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
                    aria-hidden="true"
                  >
                    {CELEBRATION_BRICKS.map((b, i) => (
                      <motion.div
                        key={i}
                        initial={{opacity: 1, x: 0, y: 0, scale: 0.4, rotate: 0}}
                        animate={{opacity: 0, x: b.x * 2, y: b.y * 2, scale: 1.15, rotate: b.rot * 2}}
                        transition={{duration: 0.9, ease: [0.16, 1, 0.3, 1]}}
                        style={{backgroundColor: b.color}}
                        className="absolute w-7 h-4 rounded border-2 border-[#25262a]"
                      />
                    ))}
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Right: Live Status & Controls */}
        <div className="lg:col-span-5 flex flex-col">
          <LegoTopStuds color={stats.isValid ? 'green' : 'red'} count={5} />
          <div className="brick-panel flex-1 overflow-hidden flex flex-col">
            <LegoBrickHeader
              color={stats.isValid ? 'green' : 'red'}
              title={stats.isValid ? '合法覆盖' : '存在未覆盖道路'}
              studCount={3}
            />
            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[#f6c823] border-2 border-[#25262a] p-3 shadow-[3px_3px_0_#25262a]">
                    <div className="text-xs font-extrabold text-[#25262a]/80">当前总费用</div>
                    <div className="text-4xl font-black font-display tabular-nums text-[#25262a]">
                      {stats.totalCost}
                    </div>
                  </div>

                  <div
                    className={`rounded-xl border-2 border-[#25262a] p-3 shadow-[3px_3px_0_#25262a] ${
                      stats.isValid ? 'bg-[#35925b] text-white' : 'bg-[#e74636] text-white'
                    }`}
                  >
                    <div className="text-xs font-bold text-white/85">方案合法性</div>
                    <div className="text-lg font-black mt-2 flex items-center gap-1.5">
                      {stats.isValid ? (
                        <>
                          <CheckCircle2 className="w-5 h-5 text-[#f6c823]" />
                          合法
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-5 h-5 text-[#f6c823]" />
                          未覆盖
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-[#f7f4ec] border-2 border-[#25262a] divide-y-2 divide-slate-200 text-xs sm:text-sm overflow-hidden">
                  <div className="px-3.5 py-2 flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-600">已选集合 U</span>
                    <span className="font-mono font-black text-[#25262a] tabular-nums">
                      {stats.selectedIds.length > 0 ? `{ ${stats.selectedIds.join(', ')} }` : '∅'}
                    </span>
                  </div>
                  <div className="px-3.5 py-2 flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-600">解向量 x</span>
                    <span className="font-mono font-black text-[#2f79c3] tabular-nums">
                      ({stats.vector.join(' ')})
                    </span>
                  </div>
                  <div className="px-3.5 py-2 flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-600">未覆盖边</span>
                    <span className={`font-mono font-black tabular-nums ${stats.uncovered > 0 ? 'text-[#e74636]' : 'text-[#35925b]'}`}>
                      {stats.uncovered}
                    </span>
                  </div>
                  {revealed && (
                    <div className="px-3.5 py-2 flex items-center justify-between gap-2 bg-[#e5f3ea]">
                      <span className="font-extrabold text-[#1e613d]">真实最优费用</span>
                      <span className="font-mono font-black text-[#1e613d] tabular-nums">
                        {optimal.bestCost}（差距 {Math.max(0, stats.totalCost - optimal.bestCost)}）
                      </span>
                    </div>
                  )}
                </div>

                {feedback && (
                  <div
                    className={`rounded-xl border-2 border-[#25262a] px-3.5 py-2.5 text-xs sm:text-sm font-bold leading-relaxed shadow-[3px_3px_0_#25262a] ${
                      feedback.kind === 'optimal'
                        ? 'bg-[#e5f3ea] text-[#1e613d]'
                        : feedback.kind === 'suboptimal'
                        ? 'bg-[#f6c823] text-[#25262a]'
                        : 'bg-[#fce7e5] text-[#7F1D1D]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-black mb-0.5">
                      {feedback.kind === 'optimal' && <Trophy className="w-4 h-4 text-[#35925b]" />}
                      {feedback.title}
                    </div>
                    {feedback.message}
                  </div>
                )}
              </div>

              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleUndo}
                    disabled={history.length <= 1}
                    className="brick-btn brick-btn-neutral px-3 py-2 text-sm"
                  >
                    <Undo2 className="w-4 h-4" />
                    撤销操作
                  </button>
                  <button
                    type="button"
                    onClick={handleClear}
                    className="brick-btn brick-btn-neutral px-3 py-2 text-sm"
                  >
                    <RotateCcw className="w-4 h-4" />
                    清空选择
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="brick-btn brick-btn-green px-3 py-2.5 text-sm"
                  >
                    <Send className="w-4 h-4" />
                    提交方案
                  </button>
                  <button
                    type="button"
                    onClick={handleRevealOptimal}
                    className="brick-btn brick-btn-yellow px-3 py-2.5 text-sm"
                  >
                    <Eye className="w-4 h-4" />
                    查看最优解
                  </button>
                </div>
                <button
                  type="button"
                  onClick={onNext}
                  className="brick-btn brick-btn-blue w-full px-4 py-2 text-sm"
                >
                  规模更大怎么办？进入 04 算法设计
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
