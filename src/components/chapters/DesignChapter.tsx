import {useState} from 'react';
import {ArrowRight, ChevronRight, Scissors, Sparkles} from 'lucide-react';
import {LegoBrickHeader} from '../LegoBrickHeader';
import {MathFormula} from '../MathFormula';

interface DesignChapterProps {
  onNext: () => void;
}

const FLOW_STEPS = [
  {title: '初始化根结点', color: 'bg-[#2f79c3] text-white'},
  {title: '加入最小优先队列', color: 'bg-[#2f79c3] text-white'},
  {title: '取出 LB 最小活结点', color: 'bg-[#f6c823] text-[#25262a]'},
  {title: '判断 LB ≥ UB ? 剪枝', color: 'bg-[#e74636] text-white'},
  {title: '判断是否为叶结点', color: 'bg-[#f6c823] text-[#25262a]'},
  {title: '更新最优解或左右分支', color: 'bg-[#35925b] text-white'},
  {title: '合法且有希望则入队', color: 'bg-[#2f79c3] text-white'},
  {title: '循环至队空或队首≥UB', color: 'bg-[#25262a] text-white'},
  {title: '输出最优费用与向量', color: 'bg-[#35925b] text-white'},
];

const CONCEPTS = [
  {term: '活结点', desc: '已生成并放入优先队列、但尚未扩展其子结点的结点。', color: 'bg-[#2f79c3] text-white'},
  {term: '扩展结点', desc: '当前刚从队首取出、正在生成左右子结点的结点。', color: 'bg-[#f6c823] text-[#25262a]'},
  {term: '死结点', desc: '已扩展完毕，或因不可行/下界过大而被剪枝淘汰的结点。', color: 'bg-[#e74636] text-white'},
  {term: '优先队列', desc: '按费用下界 LB 从小到大排列活结点的数据结构（小根堆）。', color: 'bg-[#35925b] text-white'},
  {term: '上界 UB', desc: '当前已找到的最优可行解费用 bestCost（初始为 ∞）。', color: 'bg-[#f6c823] text-[#25262a]'},
  {term: '下界 LB', desc: '当前结点向后扩展所能达到费用的保守最小值估计。', color: 'bg-[#25262a] text-white'},
];

export function DesignChapter({onNext}: DesignChapterProps) {
  const [tab, setTab] = useState<'enum' | 'tree' | 'concept' | 'bound' | 'prune'>('enum');
  const [enumN, setEnumN] = useState(7);
  const [treeLevel, setTreeLevel] = useState(2);

  const candidates = Math.pow(2, enumN);
  const treeTotal = Math.pow(2, enumN + 1) - 1;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-extrabold text-[#2f79c3]">04 · 算法设计</p>
          <h2 className="text-2xl sm:text-3xl font-black text-[#25262a] mt-0.5">
            优先队列式分支限界法理论框架
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            {id: 'enum', label: '4.1 暴力枚举'},
            {id: 'tree', label: '4.2 解空间树'},
            {id: 'concept', label: '4.3 核心概念'},
            {id: 'bound', label: '4.4 状态与限界'},
            {id: 'prune', label: '4.5–4.7 剪枝与流程'},
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`brick-btn px-3 py-1.5 text-xs sm:text-sm ${
                tab === item.id ? 'brick-btn-yellow' : 'brick-btn-neutral'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4.1 Brute Force Slider */}
      {tab === 'enum' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-6 brick-panel overflow-hidden flex flex-col">
            <LegoBrickHeader color="red" title="4.1 从暴力枚举开始" studCount={4} compact />
            <div className="p-6 flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-3 text-sm sm:text-base text-slate-800 leading-relaxed">
                <p>
                  每个顶点都有<strong>选择 (1)</strong> 和<strong>不选择 (0)</strong>{' '}
                  两种可能，因此 <MathFormula tex="n" /> 个顶点对应{' '}
                  <MathFormula tex="2^n" /> 种候选方案。
                </p>
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between text-sm font-extrabold">
                    <span>调整顶点数 n</span>
                    <span className="font-mono text-lg text-[#2f79c3] tabular-nums">
                      n = {enumN}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={30}
                    value={enumN}
                    onChange={(e) => setEnumN(Number(e.target.value))}
                    className="w-full accent-[#e74636] cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] font-mono text-slate-500">
                    <button type="button" onClick={() => setEnumN(7)} className="cursor-pointer hover:text-[#2f79c3]">n=7</button>
                    <button type="button" onClick={() => setEnumN(10)} className="cursor-pointer hover:text-[#2f79c3]">n=10</button>
                    <button type="button" onClick={() => setEnumN(20)} className="cursor-pointer hover:text-[#2f79c3]">n=20</button>
                    <button type="button" onClick={() => setEnumN(30)} className="cursor-pointer hover:text-[#2f79c3]">n=30</button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#f6c823] border-2 border-[#25262a] p-4 shadow-[3px_3px_0_#25262a]">
                  <div className="text-xs font-extrabold">候选方案数 2ⁿ</div>
                  <div className="text-2xl sm:text-3xl font-black font-mono tabular-nums mt-1">
                    {candidates.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-xl bg-[#f7f4ec] border-2 border-[#25262a] p-4 shadow-[3px_3px_0_#cfc6b1]">
                  <div className="text-xs font-extrabold text-slate-600">
                    完整树结点 2ⁿ⁺¹−1
                  </div>
                  <div className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-[#e74636] mt-1">
                    {treeTotal.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 brick-panel overflow-hidden flex flex-col">
            <LegoBrickHeader color="blue" title="指数级增长直观对比" studCount={4} compact />
            <div className="p-6 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                {[
                  {n: 7, val: 128, pct: 12, label: '课堂秒算'},
                  {n: 10, val: 1024, pct: 26, label: '千级方案'},
                  {n: 20, val: 1048576, pct: 58, label: '百万级！'},
                  {n: 30, val: 1073741824, pct: 100, label: '十亿级！'},
                ].map((row) => (
                  <div key={row.n} className="space-y-1">
                    <div className="flex items-center justify-between text-xs sm:text-sm font-bold">
                      <span className="font-mono">n = {row.n}</span>
                      <span className="font-mono tabular-nums text-[#2f79c3]">
                        {row.val.toLocaleString()} 种 · {row.label}
                      </span>
                    </div>
                    <div className="h-5 rounded-md bg-[#e9e4d7] border-2 border-[#25262a] overflow-hidden">
                      <div
                        style={{width: `${row.pct}%`}}
                        className={`h-full border-r-2 border-[#25262a] ${
                          row.n === 30
                            ? 'bg-[#e74636]'
                            : row.n === 20
                            ? 'bg-[#f6c823]'
                            : row.n === 10
                            ? 'bg-[#f6c823]'
                            : 'bg-[#35925b]'
                        }`}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-sm font-bold text-slate-700 bg-[#f7f4ec] border-2 border-[#25262a] rounded-xl px-4 py-3">
                因此必须使用<strong>剪枝与限界</strong>，在搜索过程中尽早砍掉不可能产生最优解的庞大子树！
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 4.2 Subset Tree Stepper (4 vertices example) */}
      {tab === 'tree' && (
        <div className="brick-panel overflow-hidden">
          <LegoBrickHeader
            color="green"
            title="4.2 子集树结构（4 顶点示例 · 逐步展开）"
            studCount={4}
            compact
            right={
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTreeLevel((l) => Math.max(0, l - 1))}
                  disabled={treeLevel === 0}
                  className="px-2.5 py-1 rounded bg-white text-[#25262a] text-xs font-extrabold border border-[#25262a] disabled:opacity-40 cursor-pointer"
                >
                  收起一层
                </button>
                <button
                  type="button"
                  onClick={() => setTreeLevel((l) => Math.min(4, l + 1))}
                  disabled={treeLevel === 4}
                  className="px-2.5 py-1 rounded bg-[#f6c823] text-[#25262a] text-xs font-extrabold border border-[#25262a] disabled:opacity-40 cursor-pointer"
                >
                  展开第 {Math.min(4, treeLevel + 1)} 层
                </button>
              </div>
            }
          />
          <div className="p-4">
            <svg viewBox="0 0 820 300" className="w-full h-auto bg-[#e9e4d7] rounded-xl border-2 border-[#25262a]">
              {Array.from({length: treeLevel + 1}).map((_, depth) => {
                const count = Math.pow(2, depth);
                const y = 38 + depth * 60;
                return (
                  <g key={depth}>
                    {depth > 0 &&
                      Array.from({length: count}).map((__, idx) => {
                        const x = (820 / (count + 1)) * (idx + 1);
                        const pIdx = Math.floor(idx / 2);
                        const pCount = Math.pow(2, depth - 1);
                        const px = (820 / (pCount + 1)) * (pIdx + 1);
                        const py = 38 + (depth - 1) * 60;
                        const isLeft = idx % 2 === 0;
                        return (
                          <line
                            key={`e-${depth}-${idx}`}
                            x1={px}
                            y1={py + 12}
                            x2={x}
                            y2={y - 12}
                            stroke={isLeft ? '#2f79c3' : '#64748B'}
                            strokeWidth="2.5"
                          />
                        );
                      })}
                    {Array.from({length: count}).map((__, idx) => {
                      const x = (820 / (count + 1)) * (idx + 1);
                      const isLeft = idx % 2 === 0;
                      const label = depth === 0 ? 'Root' : isLeft ? `x${depth}=1` : `x${depth}=0`;
                      return (
                        <g key={`n-${depth}-${idx}`} transform={`translate(${x}, ${y})`}>
                          <rect
                            x={depth >= 4 ? -19 : -24}
                            y="-12"
                            width={depth >= 4 ? 38 : 48}
                            height="24"
                            rx="5"
                            fill={
                              depth === 0
                                ? '#f6c823'
                                : depth === 4
                                ? '#35925b'
                                : isLeft
                                ? '#2f79c3'
                                : '#FFFFFF'
                            }
                            stroke="#25262a"
                            strokeWidth="2"
                          />
                          <text
                            textAnchor="middle"
                            y="4"
                            fontSize={depth >= 4 ? '9' : '11'}
                            fontWeight="800"
                            fill={depth === 0 || (depth > 0 && !isLeft && depth < 4) ? '#25262a' : '#FFFFFF'}
                            className="font-mono"
                          >
                            {depth >= 4 ? (isLeft ? '1' : '0') : label}
                          </text>
                        </g>
                      );
                    })}
                    <text x="14" y={y + 4} fontSize="11" fontWeight="800" fill="#475569">
                      L{depth}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold text-slate-700">
              <span>当前展开到第 {treeLevel} 层 · 蓝线左分支 = 选 (1) · 灰线右分支 = 不选 (0)</span>
              <span className="font-mono text-[#2f79c3]">
                从根到叶路径 = 一组完整 0-1 决策向量
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 4.3 Core Concepts */}
      {tab === 'concept' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CONCEPTS.map((c) => (
              <div key={c.term} className="brick-panel overflow-hidden">
                <div className={`px-4 py-2 font-black text-sm border-b-2 border-[#25262a] ${c.color}`}>
                  {c.term}
                </div>
                <p className="p-4 text-sm text-slate-800 leading-relaxed font-medium">
                  {c.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="brick-panel overflow-hidden">
            <LegoBrickHeader color="yellow" title="为什么本题使用最小优先队列？" studCount={4} compact />
            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-800">
              <div className="rounded-xl bg-[#f7f4ec] border-2 border-[#25262a] p-4">
                <div className="font-black text-[#25262a] mb-1">回溯法（DFS）</div>
                通常按深度优先盲目探索，可能先钻入包含高权值顶点的昂贵分支，上界收紧慢。
              </div>
              <div className="rounded-xl bg-[#e5f3ea] border-2 border-[#1e613d] p-4">
                <div className="font-black text-[#1e613d] mb-1">优先队列式分支限界法（BFS+小根堆）</div>
                每次优先扩展<strong>下界 LB 最小</strong>的活结点，最快逼近全局最优解，一旦队首 LB ≥ UB 即可立即终止。
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4.4 State Struct & Lower/Upper Bound */}
      {tab === 'bound' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-6 brick-panel overflow-hidden flex flex-col">
            <LegoBrickHeader color="dark" title="4.4 搜索结点状态设计 (C++)" studCount={3} compact />
            <pre className="p-5 bg-[#0F172A] text-slate-100 font-mono text-xs sm:text-sm leading-relaxed flex-1 overflow-x-auto">
{`struct Node {
    int level;       // 当前决策深度 (已定 1..level)
    int cost;        // 当前累计费用 C
    int lb;          // 当前费用下界 LB = C
    int parentId;    // 父结点编号与分支方向
    vector<int> x;   // -1 未定, 0 不选, 1 选择
};`}
            </pre>
          </div>

          <div className="lg:col-span-6 brick-panel overflow-hidden flex flex-col">
            <LegoBrickHeader color="blue" title="4.5 限界函数与数字示例" studCount={3} compact />
            <div className="p-5 space-y-4 flex-1 flex flex-col justify-between text-sm sm:text-[15px] text-slate-800">
              <div className="space-y-2">
                <p>已确定前 <MathFormula tex="i" /> 个顶点时，累计费用为：</p>
                <div className="rounded-xl bg-[#e8f1fa] border-2 border-[#1c508d] px-4 py-2.5 text-center">
                  <MathFormula tex="C = \sum_{j=1}^{i} w_j x_j,\quad \mathrm{LB} = C,\quad \mathrm{UB} = \text{bestCost}" display />
                </div>
                <p className="text-xs sm:text-sm text-slate-700">
                  因为所有顶点权值 <MathFormula tex="w_j > 0" />，后续决策不可能让费用降低，所以 <MathFormula tex="C" /> 是天然合法的下界。
                </p>
              </div>
              <div className="rounded-xl bg-[#f6c823] border-2 border-[#25262a] p-4 font-bold text-[#25262a]">
                数字示例：若已找到合法解 UB = 14，某分支刚选了权值 100 的顶点（LB = 100），因为 100 ≥ 14，该分支不可能更优！
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4.6 Pruning + 4.7 Flowchart */}
      {tab === 'prune' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="brick-panel overflow-hidden">
              <LegoBrickHeader
                color="red"
                title={
                  <span className="inline-flex items-center gap-1.5">
                    <Scissors className="w-4 h-4" />
                    可行性剪枝
                  </span>
                }
                studCount={3}
                compact
              />
              <div className="p-5 space-y-2.5 text-sm text-slate-800">
                <p>存在某条边 <MathFormula tex="(u,v)\in E" /> 两端均已被确定为不选：</p>
                <div className="rounded-lg bg-[#fce7e5] border-2 border-[#a62824] px-3 py-2 text-center">
                  <MathFormula tex="x_u = 0 \;\land\; x_v = 0 \implies \text{剪枝}" display />
                </div>
                <p className="text-xs font-semibold text-slate-600">
                  例：教材样例中 x2 = 0 且 x4 = 0 时，边 (2,4) 永远无法覆盖。
                </p>
              </div>
            </div>

            <div className="brick-panel overflow-hidden">
              <LegoBrickHeader
                color="orange"
                title={
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    最优性剪枝
                  </span>
                }
                studCount={3}
                compact
              />
              <div className="p-5 space-y-2.5 text-sm text-slate-800">
                <p>已存在合法最优解 UB，且当前分支下界不再严格更小：</p>
                <div className="rounded-lg bg-[#fef7dc] border-2 border-[#b2820d] px-3 py-2 text-center">
                  <MathFormula tex="\mathrm{LB} \ge \mathrm{UB} \implies \text{剪枝}" display />
                </div>
                <p className="text-xs font-semibold text-slate-600">
                  例：已知最优费用 UB = 14，遇到 LB = 100 时立即剪掉该分支。
                </p>
              </div>
            </div>
          </div>

          <div className="brick-panel overflow-hidden">
            <LegoBrickHeader color="blue" title="4.7 算法整体流程图" studCount={4} compact />
            <div className="p-5 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {FLOW_STEPS.map((fs, i) => (
                  <div key={fs.title} className="flex items-center gap-2">
                    <div
                      className={`px-3 py-2 rounded-lg border-2 border-[#25262a] text-xs font-extrabold shadow-[3px_3px_0_#25262a] ${fs.color}`}
                    >
                      {i + 1}. {fs.title}
                    </div>
                    {i < FLOW_STEPS.length - 1 && (
                      <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                    )}
                  </div>
                ))}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onNext}
                  className="brick-btn brick-btn-green px-5 py-2.5 text-sm"
                >
                  进入 05 动态演示实验室
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
