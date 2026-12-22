import {useState} from 'react';
import {ArrowRight, CheckCircle2, XCircle} from 'lucide-react';
import {
  SAMPLE_EDGES,
  SAMPLE_VERTICES,
  STAR_EDGES,
  STAR_VERTICES,
} from '../../data/problemData';
import {GraphCanvas} from '../GraphCanvas';
import {LegoBrickHeader} from '../LegoBrickHeader';
import {MathFormula} from '../MathFormula';

interface ModelingChapterProps {
  onNext: () => void;
}

const MINI_V = [
  {id: 1, weight: 1, x: 110, y: 120, landmark: ''},
  {id: 2, weight: 1, x: 280, y: 60, landmark: ''},
  {id: 3, weight: 1, x: 450, y: 120, landmark: ''},
  {id: 4, weight: 1, x: 280, y: 220, landmark: ''},
];
const MINI_E = [
  {u: 1, v: 2, street: ''},
  {u: 2, v: 3, street: ''},
  {u: 1, v: 4, street: ''},
  {u: 3, v: 4, street: ''},
];

export function ModelingChapter({onNext}: ModelingChapterProps) {
  const [section, setSection] = useState<'def' | 'trap' | 'sample'>('def');
  const [starPlan, setStarPlan] = useState<'A' | 'B'>('A');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-extrabold text-[#2f79c3]">02 · 数学建模</p>
          <h2 className="text-2xl sm:text-3xl font-black text-[#25262a] mt-0.5">
            {section === 'def'
              ? '2.1–2.2 顶点覆盖定义与数学模型'
              : section === 'trap'
              ? '2.3 最少顶点 ≠ 最小费用（星形图）'
              : '2.4 教材样例图（悬停顶点高亮关联边）'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            {id: 'def', label: '定义与模型'},
            {id: 'trap', label: '易混淆辨析'},
            {id: 'sample', label: '教材样例'},
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSection(t.id as 'def' | 'trap' | 'sample')}
              className={`brick-btn px-3.5 py-2 text-sm ${
                section === t.id ? 'brick-btn-blue' : 'brick-btn-neutral'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Section 2.1 + 2.2 */}
      {section === 'def' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-6 space-y-5 flex flex-col">
            <div className="brick-panel overflow-hidden">
              <LegoBrickHeader color="blue" title="2.1 顶点覆盖定义" studCount={3} compact />
              <div className="p-5 space-y-3 text-sm sm:text-[15px] text-slate-800 leading-relaxed">
                <p>
                  设 <MathFormula tex="G=(V,E)" /> 为无向图，<MathFormula tex="U\subseteq V" />。若满足：
                </p>
                <div className="rounded-xl bg-[#e8f1fa] border-2 border-[#1c508d] px-4 py-3 text-center">
                  <MathFormula tex="\forall (u,v)\in E,\quad u\in U \;\text{或}\; v\in U" display />
                </div>
                <p>
                  则称 <MathFormula tex="U" /> 为图 <MathFormula tex="G" /> 的一个<strong>顶点覆盖</strong>。
                </p>
              </div>
            </div>

            <div className="brick-panel overflow-hidden flex-1">
              <LegoBrickHeader color="yellow" title="2.2 最小权顶点覆盖（0-1 规划）" studCount={3} compact />
              <div className="p-5 space-y-3 text-sm sm:text-[15px] text-slate-800">
                <p>
                  每个顶点有正整数权值 <MathFormula tex="w_i > 0" />。设决策变量{' '}
                  <MathFormula tex="x_i = 1" />（选择）或 <MathFormula tex="0" />（不选）：
                </p>
                <div className="rounded-xl bg-[#f7f4ec] border-2 border-[#25262a] px-4 py-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#2f79c3]">目标函数</span>
                    <MathFormula tex="\min \sum_{i=1}^{n} w_i x_i" display />
                  </div>
                  <div className="border-t-2 border-slate-300 pt-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#e74636]">约束条件</span>
                    <MathFormula tex="x_u + x_v \ge 1,\quad \forall (u,v)\in E" display />
                  </div>
                  <div className="border-t-2 border-slate-300 pt-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#35925b]">整数约束</span>
                    <MathFormula tex="x_i \in \{0, 1\}" display />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-rows-2 gap-4">
            <div className="brick-panel overflow-hidden flex flex-col">
              <LegoBrickHeader
                color="green"
                title={
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    合法顶点覆盖示例：U = {'{1, 3}'}
                  </span>
                }
                studCount={2}
                compact
              />
              <div className="p-3 flex-1 flex items-center">
                <GraphCanvas
                  vertices={MINI_V}
                  edges={MINI_E}
                  mode="interactive"
                  selectedIds={new Set([1, 3])}
                  className="max-h-[195px]"
                />
              </div>
            </div>

            <div className="brick-panel overflow-hidden flex flex-col">
              <LegoBrickHeader
                color="red"
                title={
                  <span className="inline-flex items-center gap-1.5">
                    <XCircle className="w-4 h-4" />
                    非法方案示例：U = {'{1}'}（存在未覆盖边）
                  </span>
                }
                studCount={2}
                compact
              />
              <div className="p-3 flex-1 flex items-center">
                <GraphCanvas
                  vertices={MINI_V}
                  edges={MINI_E}
                  mode="interactive"
                  selectedIds={new Set([1])}
                  className="max-h-[195px]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Section 2.3: Star Graph Trap */}
      {section === 'trap' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="brick-panel overflow-hidden flex-1 flex flex-col">
              <LegoBrickHeader color="red" title="星形图对比实验" studCount={3} compact />
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <p className="text-sm sm:text-[15px] text-slate-800 leading-relaxed">
                  中心顶点权值高达 <strong>100</strong>，四个叶子顶点权值均为 <strong>1</strong>。
                  比较以下两种合法覆盖方案：
                </p>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => setStarPlan('A')}
                    className={`w-full text-left rounded-xl border-2 border-[#25262a] p-4 cursor-pointer ${
                      starPlan === 'A'
                        ? 'bg-[#fce7e5] shadow-[4px_4px_0_#25262a]'
                        : 'bg-white shadow-[2px_2px_0_#cfc6b1]'
                    }`}
                  >
                    <div className="flex items-center justify-between font-black text-base text-[#25262a]">
                      <span>方案 A：选中心顶点 {'{v1}'}</span>
                      <span className="font-mono text-[#e74636]">总费用 100</span>
                    </div>
                    <div className="text-xs font-bold text-slate-600 mt-1">
                      顶点数量：1 个（度数最大 = 4）
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setStarPlan('B')}
                    className={`w-full text-left rounded-xl border-2 border-[#25262a] p-4 cursor-pointer ${
                      starPlan === 'B'
                        ? 'bg-[#e5f3ea] shadow-[4px_4px_0_#25262a]'
                        : 'bg-white shadow-[2px_2px_0_#cfc6b1]'
                    }`}
                  >
                    <div className="flex items-center justify-between font-black text-base text-[#25262a]">
                      <span>方案 B：选全部叶子 {'{v2,v3,v4,v5}'}</span>
                      <span className="font-mono text-[#35925b]">总费用 4</span>
                    </div>
                    <div className="text-xs font-bold text-slate-600 mt-1">
                      顶点数量：4 个（虽然数量多，但便宜 25 倍！）
                    </div>
                  </button>
                </div>

                <div className="rounded-xl bg-[#f6c823] border-2 border-[#25262a] px-4 py-3 text-sm font-extrabold text-[#25262a]">
                  结论：最小顶点覆盖 ≠ 最小权顶点覆盖！贪心优先选“度数最大”的顶点不能保证全局最优。
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 brick-panel overflow-hidden flex flex-col">
            <LegoBrickHeader
              color={starPlan === 'A' ? 'red' : 'green'}
              title={starPlan === 'A' ? '方案 A：总费用 100' : '方案 B：总费用 4（最优！）'}
              studCount={4}
              compact
            />
            <div className="p-4 flex-1 flex items-center">
              <GraphCanvas
                vertices={STAR_VERTICES}
                edges={STAR_EDGES}
                mode="interactive"
                showCameras
                selectedIds={starPlan === 'A' ? new Set([1]) : new Set([2, 3, 4, 5])}
              />
            </div>
          </div>
        </div>
      )}

      {/* Section 2.4: Textbook Sample Graph (without spoiling optimal answer!) */}
      {section === 'sample' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 brick-panel overflow-hidden flex flex-col">
            <LegoBrickHeader
              color="blue"
              title="教材实现题 6-2 输入图（7 顶点 · 7 边）"
              studCount={4}
              compact
              right={
                <span className="text-xs font-bold text-[#2f79c3]">
                  悬停顶点高亮关联边
                </span>
              }
            />
            <div className="p-4 flex-1 flex flex-col justify-between gap-2">
              <GraphCanvas
                vertices={SAMPLE_VERTICES}
                edges={SAMPLE_EDGES}
                mode="model"
                enableHoverHighlight
                highlightHighWeight
              />
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-600">
                <span>红积木：权值 100 · 橙积木：权值 10 · 蓝积木：权值 1</span>
                <span>最优解暂时保密，下一章请你亲手挑战！</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 brick-panel overflow-hidden flex flex-col justify-between">
            <LegoBrickHeader color="dark" title="input.txt" studCount={3} compact />
            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <pre className="font-mono text-sm leading-relaxed text-[#25262a] bg-[#f7f4ec] border-2 border-[#25262a] rounded-xl p-4 font-bold tabular-nums">
{`7 7
1 100 1 1 1 100 10
1 6
2 4
2 5
3 6
4 5
4 6
6 7`}
              </pre>

              <div className="space-y-3">
                <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed">
                  提示：第 1 行为顶点数 n 和边数 m，第 2 行为每个顶点的权值，接下来 m 行为每条无向边的两个端点。
                </p>
                <button
                  type="button"
                  onClick={onNext}
                  className="brick-btn brick-btn-yellow w-full px-4 py-2.5 text-sm"
                >
                  前往 03 互动挑战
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
