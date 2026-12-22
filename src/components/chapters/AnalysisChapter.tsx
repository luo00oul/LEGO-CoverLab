import {useMemo, useState} from 'react';
import {motion} from 'framer-motion';
import {Code2, FileText} from 'lucide-react';
import {
  CODE_ANNOTATIONS,
  COURSE_INFO,
  CPP_CODE_CORE,
  CPP_CODE_FULL,
  SAMPLE_EDGES,
  SAMPLE_VERTICES,
  TEACHING_EDGES,
  TEACHING_VERTICES,
  TEAM_MEMBERS,
} from '../../data/problemData';
import {computeMatchingLowerBound, runBranchAndBound} from '../../utils/branchAndBound';
import {GraphCanvas} from '../GraphCanvas';
import {LegoBrickHeader, LegoTopStuds} from '../LegoBrickHeader';
import {MathFormula} from '../MathFormula';

export function AnalysisChapter() {
  const [tab, setTab] = useState<'code' | 'proof' | 'compare' | 'summary'>('code');
  const [showFullCode, setShowFullCode] = useState(false);
  const [activeAnnoId, setActiveAnnoId] = useState<string>(CODE_ANNOTATIONS[0].id);

  const codeText = showFullCode ? CPP_CODE_FULL : CPP_CODE_CORE;
  const codeLines = useMemo(() => codeText.split('\n'), [codeText]);
  const activeAnno = CODE_ANNOTATIONS.find((a) => a.id === activeAnnoId)!;

  const textbookStats = useMemo(() => {
    const steps = runBranchAndBound(SAMPLE_VERTICES, SAMPLE_EDGES);
    return steps[steps.length - 1].stats;
  }, []);
  const teachingStats = useMemo(() => {
    const steps = runBranchAndBound(TEACHING_VERTICES, TEACHING_EDGES);
    return steps[steps.length - 1].stats;
  }, []);
  const matching = useMemo(
    () => computeMatchingLowerBound(SAMPLE_VERTICES, SAMPLE_EDGES),
    [],
  );

  const fullTextbookTree = Math.pow(2, SAMPLE_VERTICES.length + 1) - 1; // 255
  const fullTeachingTree = Math.pow(2, TEACHING_VERTICES.length + 1) - 1; // 63

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-extrabold text-[#2f79c3]">06 · 分析与总结</p>
          <h2 className="text-2xl sm:text-3xl font-black text-[#25262a] mt-0.5">
            代码实现、正确性证明、效果对比与致谢
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            {id: 'code', label: '核心代码', active: 'brick-btn-blue'},
            {id: 'proof', label: '证明与复杂度', active: 'brick-btn-green'},
            {id: 'compare', label: '效果对比与拓展', active: 'brick-btn-orange'},
            {id: 'summary', label: '总结与致谢', active: 'brick-btn-yellow'},
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`brick-btn px-3.5 py-2 text-xs sm:text-sm ${
                tab === item.id ? item.active : 'brick-btn-neutral'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 6.1 Core / Full C++17 Code */}
      {tab === 'code' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 brick-panel overflow-hidden flex flex-col">
            <LegoBrickHeader
              color="dark"
              title={showFullCode ? '完整 C++17 代码 (含文件读写)' : '核心代码片段'}
              studCount={3}
              compact
              right={
                <button
                  type="button"
                  onClick={() => setShowFullCode((v) => !v)}
                  className="px-2.5 py-1 rounded bg-[#f6c823] text-[#25262a] text-xs font-extrabold border border-[#25262a] inline-flex items-center gap-1 cursor-pointer"
                >
                  {showFullCode ? <Code2 className="w-3.5 h-3.5" /> : <FileText className="w-3.5 h-3.5" />}
                  {showFullCode ? '切回核心片段' : '展开完整代码'}
                </button>
              }
            />
            <div className="bg-[#0F172A] text-slate-100 font-mono text-xs sm:text-[12.5px] leading-relaxed overflow-auto max-h-[470px] py-3">
              {codeLines.map((line, idx) => {
                const lineNum = idx + 1;
                const isHighlighted =
                  !showFullCode &&
                  lineNum >= activeAnno.lines[0] &&
                  lineNum <= activeAnno.lines[1];
                return (
                  <div
                    key={lineNum}
                    className={`flex px-3 transition-colors duration-150 ${
                      isHighlighted ? 'bg-[#2f79c3]/45 text-white' : 'text-slate-300'
                    }`}
                  >
                    <span className="w-8 shrink-0 text-right pr-3 select-none text-slate-500 tabular-nums">
                      {lineNum}
                    </span>
                    <pre className="whitespace-pre font-mono">{line || ' '}</pre>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-2.5 flex flex-col">
            <p className="text-xs font-extrabold text-slate-700">
              {showFullCode
                ? '完整程序支持题目要求的 input.txt / output.txt 读写，可直接编译运行。'
                : '点击以下卡片高亮对应核心语句：'}
            </p>
            {CODE_ANNOTATIONS.map((anno) => {
              const active = !showFullCode && anno.id === activeAnnoId;
              const badgeColor =
                anno.color === 'blue'
                  ? 'bg-[#2f79c3] text-white'
                  : anno.color === 'red'
                  ? 'bg-[#e74636] text-white'
                  : anno.color === 'orange'
                  ? 'bg-[#f6c823] text-[#25262a]'
                  : anno.color === 'yellow'
                  ? 'bg-[#f6c823] text-[#25262a]'
                  : 'bg-[#35925b] text-white';

              return (
                <button
                  key={anno.id}
                  type="button"
                  onClick={() => {
                    setShowFullCode(false);
                    setActiveAnnoId(anno.id);
                  }}
                  className={`w-full text-left rounded-xl border-2 border-[#25262a] p-3 transition-transform cursor-pointer ${
                    active
                      ? 'bg-[#fffdf8] shadow-[0_3px_0_#2f79c3] -translate-y-0.5'
                      : 'bg-white shadow-[2px_2px_0_#cfc6b1] hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-extrabold text-xs sm:text-sm text-[#25262a]">
                      {anno.title}
                    </span>
                    <span
                      className={`font-mono font-bold text-[10.5px] px-1.5 py-0.5 rounded border border-[#25262a] tabular-nums shrink-0 ${badgeColor}`}
                    >
                      L{anno.lines[0]}–{anno.lines[1]}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">{anno.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 6.2 Correctness Proof & 6.3 Complexity */}
      {tab === 'proof' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="brick-panel overflow-hidden">
              <LegoBrickHeader color="blue" title="1. 解空间完整性" studCount={2} compact />
              <p className="p-4 text-sm text-slate-800 leading-relaxed">
                二叉子集树的 <MathFormula tex="2^n" /> 个叶结点与图 <MathFormula tex="G" />{' '}
                的全部顶点子集一一对应。任意合法最优解 <MathFormula tex="U^*" />{' '}
                均唯一对应一条从根结点到叶结点的路径。
              </p>
            </div>

            <div className="brick-panel overflow-hidden">
              <LegoBrickHeader color="red" title="2. 剪枝安全性" studCount={2} compact />
              <p className="p-4 text-sm text-slate-800 leading-relaxed">
                可行性剪枝仅淘汰含双端未选边 <MathFormula tex="(u,v)" />{' '}
                的不合法子树；最优性剪枝依赖正权单调性，仅淘汰满足{' '}
                <MathFormula tex="\mathrm{LB} \ge \mathrm{UB}" /> 的分支，均不会误删{' '}
                <MathFormula tex="U^*" />。
              </p>
            </div>

            <div className="brick-panel overflow-hidden">
              <LegoBrickHeader color="green" title="3. 终止最优性" studCount={2} compact />
              <p className="p-4 text-sm text-slate-800 leading-relaxed">
                当优先队列为空，或队首（全局最小下界）活结点满足{' '}
                <MathFormula tex="\mathrm{LB} \ge \mathrm{UB}" />{' '}
                时，剩余活结点均无法改善当前最优值，故{' '}
                <MathFormula tex="\text{bestCost}" /> 必为全局最优。
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="brick-panel overflow-hidden">
              <LegoBrickHeader color="yellow" title="时间复杂度分析" studCount={3} compact />
              <div className="p-5 space-y-2.5 text-sm text-slate-800">
                <p>
                  最小权顶点覆盖属于 NP-hard 问题。剪枝能极大减少实际扩展规模，但最坏情况下仍需访问指数级结点；每个结点进行边集检查{' '}
                  <MathFormula tex="O(m)" />，堆插入/弹出与向量复制耗费 <MathFormula tex="O(n)" />。
                </p>
                <div className="rounded-lg bg-[#fffdf8] border-2 border-[#25262a] px-3 py-2 text-center">
                  <MathFormula tex="T(n,m) = O\!\left(2^n (m + n)\right)" display />
                </div>
              </div>
            </div>

            <div className="brick-panel overflow-hidden">
              <LegoBrickHeader color="dark" title="空间复杂度分析" studCount={3} compact />
              <div className="p-5 space-y-2.5 text-sm text-slate-800">
                <p>
                  优先队列在最坏情况下可能同时存储指数级数量的活结点，且每个结点需要保存长度为{' '}
                  <MathFormula tex="n" /> 的当前决策向量 <MathFormula tex="x" />。
                </p>
                <div className="rounded-lg bg-[#f7f4ec] border-2 border-[#25262a] px-3 py-2 text-center">
                  <MathFormula tex="S(n) = O\!\left(n \cdot 2^n\right)" display />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6.4 Real Search Comparison + 6.5 Matching Lower Bound Extension */}
      {tab === 'compare' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-6 brick-panel overflow-hidden flex flex-col">
            <LegoBrickHeader color="green" title="6.4 真实搜索效果对比" studCount={3} compact />
            <div className="p-5 space-y-5 flex-1 flex flex-col justify-between">
              {[
                {
                  label: '教材样例 (n=7, 最优=14)',
                  full: fullTextbookTree,
                  stats: textbookStats,
                },
                {
                  label: '教学样例 (n=5, 最优=9)',
                  full: fullTeachingTree,
                  stats: teachingStats,
                },
              ].map((item) => {
                const prunedTotal = item.stats.feasiblePruned + item.stats.boundPruned;
                const bars = [
                  {name: '完整子集树 2ⁿ⁺¹−1', val: item.full, color: 'bg-[#94A3B8]'},
                  {name: '实际生成结点', val: item.stats.generated, color: 'bg-[#2f79c3]'},
                  {name: '实际扩展结点', val: item.stats.expanded, color: 'bg-[#35925b]'},
                  {name: '直接剪枝结点', val: prunedTotal, color: 'bg-[#e74636]'},
                ];
                return (
                  <div key={item.label} className="space-y-2.5">
                    <div className="font-black text-sm text-[#25262a] flex items-center justify-between">
                      <span>{item.label}</span>
                      <span className="font-mono text-xs text-[#35925b]">
                        缩减 {(((item.full - item.stats.generated) / item.full) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {bars.map((b) => (
                        <div key={b.name} className="flex items-center gap-2 text-xs">
                          <span className="w-32 shrink-0 font-bold text-slate-700">{b.name}</span>
                          <div className="flex-1 h-5 rounded bg-[#e9e4d7] border-2 border-[#25262a] overflow-hidden">
                            <div
                              style={{width: `${Math.max(4, (b.val / item.full) * 100)}%`}}
                              className={`h-full ${b.color}`}
                            />
                          </div>
                          <span className="w-9 text-right font-mono font-black tabular-nums text-[#25262a]">
                            {b.val}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}

              <p className="text-xs font-semibold text-slate-600 pt-2 border-t-2 border-slate-200">
                统计口径统一：n 顶点完整二叉子集树共 2ⁿ⁺¹−1 个结点（其中叶结点 2ⁿ 个）。以上数据全部来自真实算法运行。
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 brick-panel overflow-hidden flex flex-col">
            <LegoBrickHeader color="blue" title="6.5 进一步思考：匹配下界" studCount={3} compact />
            <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
              <div className="space-y-2.5 text-sm text-slate-800">
                <p>
                  基础下界仅计算已产生费用。若在剩余未覆盖边中选出一组互不共享端点的<strong>匹配 M</strong>，每条匹配边至少须选一端：
                </p>
                <div className="rounded-xl bg-[#e8f1fa] border-2 border-[#1c508d] px-3 py-2 text-center">
                  <MathFormula
                    tex="\mathrm{LB} = C + \sum_{(u,v)\in M} \min(w(u), w(v))"
                    display
                  />
                </div>
              </div>
              <GraphCanvas
                vertices={SAMPLE_VERTICES}
                edges={SAMPLE_EDGES}
                mode="matching"
                matchedEdges={matching.matchedEdges}
                className="max-h-[250px]"
              />
              <p className="text-xs font-bold text-slate-700">
                例：匹配边 <span className="font-mono text-[#2f79c3]">{matching.matchedEdges.map((e) => `(${e.u},${e.v})`).join('、')}</span> 互不共享端点，根结点下界立即从 <strong>0</strong> 提升到 <strong className="text-[#2f79c3]">{matching.bound}</strong>。
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 6.6 Summary & Thanks with LEGO Brick Assembly Animation */}
      {tab === 'summary' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-6 flex flex-col gap-5">
            <div className="grid grid-cols-3 gap-3">
              {[
                {word: '分支', desc: '将原问题拆分为选/不选子问题', color: 'bg-[#2f79c3] text-white'},
                {word: '限界', desc: '估计当前分支的最低费用下界', color: 'bg-[#f6c823] text-[#25262a]'},
                {word: '剪枝', desc: '淘汰不可行或不可能更优分支', color: 'bg-[#e74636] text-white'},
              ].map((k, i) => (
                <motion.div
                  key={k.word}
                  initial={{y: -16, opacity: 0}}
                  animate={{y: 0, opacity: 1}}
                  transition={{delay: i * 0.1, type: 'spring', stiffness: 400, damping: 24}}
                  className={`rounded-xl border-2 border-[#25262a] p-4 shadow-[4px_4px_0_#25262a] ${k.color}`}
                >
                  <div className="text-2xl font-black font-display">{k.word}</div>
                  <div className="text-xs font-bold mt-1 opacity-90">{k.desc}</div>
                </motion.div>
              ))}
            </div>

            <div className="brick-panel overflow-hidden flex-1">
              <LegoBrickHeader color="green" title="三个核心问答" studCount={3} compact />
              <div className="p-5 space-y-3.5 text-sm text-slate-800">
                <div>
                  <div className="font-black text-[#2f79c3]">为什么需要优先队列？</div>
                  <p className="text-xs sm:text-sm mt-0.5">
                    每次优先扩展下界 LB 最小的活结点，更快获得优质可行解并收紧上界 UB。
                  </p>
                </div>
                <div className="pt-2.5 border-t-2 border-slate-100">
                  <div className="font-black text-[#e74636]">为什么可以根据下界剪枝？</div>
                  <p className="text-xs sm:text-sm mt-0.5">
                    由于所有顶点权值均为正数，后续扩展总费用只会增加不会降低，若 LB ≥ UB 绝无更优解。
                  </p>
                </div>
                <div className="pt-2.5 border-t-2 border-slate-100">
                  <div className="font-black text-[#35925b]">为什么最终保证全局最优解？</div>
                  <p className="text-xs sm:text-sm mt-0.5">
                    子集树覆盖完整解空间，两种剪枝均严格安全，终止时保存的可行解即为全局最小值（教材样例 14）。
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col">
            <LegoTopStuds color="yellow" count={7} />
            <div className="brick-panel flex-1 overflow-hidden flex flex-col justify-between">
              <LegoBrickHeader color="yellow" title="小组信息与致谢" studCount={4} />
              <div className="p-7 flex-1 flex flex-col justify-between gap-6">
                <div className="text-center space-y-2">
                  <div className="inline-flex items-center gap-2 mb-1">
                    {['#e74636', '#f6c823', '#35925b', '#2f79c3', '#f6c823'].map((bg, i) => (
                      <motion.span
                        key={bg}
                        initial={{y: -28, opacity: 0}}
                        animate={{y: 0, opacity: 1}}
                        transition={{delay: 0.15 + i * 0.08, type: 'spring', stiffness: 450, damping: 22}}
                        style={{backgroundColor: bg}}
                        className="block w-8 h-5 rounded-[4px] border-2 border-[#25262a] shadow-[3px_3px_0_#25262a]"
                      />
                    ))}
                  </div>
                  <h3 className="text-3xl font-black text-[#25262a]">感谢聆听！</h3>
                  <p className="text-sm font-bold text-slate-600">
                    {COURSE_INFO.university} · {COURSE_INFO.major} · {COURSE_INFO.course} · {COURSE_INFO.session}
                  </p>
                </div>

                <div className="rounded-xl bg-[#f7f4ec] border-2 border-[#25262a] p-5 space-y-3 text-sm sm:text-base shadow-[3px_3px_0_#cfc6b1]">
                  <div className="flex items-center justify-between pb-2.5 border-b-2 border-slate-300">
                    <span className="font-bold text-slate-600">组长</span>
                    <span className="font-black text-[#2f79c3] text-lg">
                      {TEAM_MEMBERS.leader}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <span className="font-bold text-slate-600 shrink-0">组员</span>
                    <div className="flex flex-wrap justify-end gap-x-4 gap-y-1.5 font-extrabold text-[#25262a]">
                      {TEAM_MEMBERS.members.map((m) => (
                        <span key={m}>{m}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <p className="text-center text-sm font-bold text-slate-600">
                  欢迎老师与各位同学提问交流 · {COURSE_INFO.brand}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
