import {useState} from 'react';
import {ArrowRight, Building2, Network} from 'lucide-react';
import {SAMPLE_EDGES, SAMPLE_VERTICES} from '../../data/problemData';
import {GraphCanvas} from '../GraphCanvas';
import {LegoBrickHeader, LegoTopStuds} from '../LegoBrickHeader';

interface IntroChapterProps {
  onNext: () => void;
}

const SCENES = [
  {
    id: 0,
    label: '场景一：未装监控',
    selected: [] as number[],
    cost: 0,
    covered: 0,
    text: '城市所有路口均尚未安装监控摄像头，7 条道路全部处于未监控状态。',
  },
  {
    id: 1,
    label: '场景二：部分安装',
    selected: [1, 4],
    cost: 2,
    covered: 4,
    text: '在路口 1 与路口 4 安装摄像头（费用 2），可同时监控相连的 4 条道路，仍有 3 条盲区道路。',
  },
  {
    id: 2,
    label: '场景三：全覆盖但可优化',
    selected: [2, 6],
    cost: 200,
    covered: 7,
    text: '只在枢纽路口 2 和 6 安装即可覆盖全部 7 条道路，但总费用高达 200！是否存在成本更低的方案？',
  },
];

const MAPPING_ROWS = [
  {real: '城市路口', math: '顶点 v ∈ V', color: 'bg-[#2f79c3]'},
  {real: '城市道路', math: '无向边 (u, v) ∈ E', color: 'bg-[#f6c823]'},
  {real: '安装费用', math: '顶点权值 w(v)', color: 'bg-[#e74636]'},
  {real: '安装摄像头', math: '选择顶点 (xᵢ = 1)', color: 'bg-[#35925b]'},
  {real: '所有道路受到监控', math: '顶点覆盖 U ⊆ V', color: 'bg-[#f6c823]'},
  {real: '最低安装费用', math: '最小权顶点覆盖', color: 'bg-[#2f79c3]'},
];

export function IntroChapter({onNext}: IntroChapterProps) {
  const [subSection, setSubSection] = useState<'deploy' | 'abstract'>('deploy');
  const [sceneIdx, setSceneIdx] = useState(0);
  const scene = SCENES[sceneIdx];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-extrabold text-[#2f79c3]">01 · 问题引入</p>
          <h2 className="text-2xl sm:text-3xl font-black text-[#25262a] mt-0.5">
            {subSection === 'deploy' ? '1.1 城市监控部署' : '1.2 从现实问题到图论问题'}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubSection('deploy')}
            className={`brick-btn px-4 py-2 text-sm ${
              subSection === 'deploy' ? 'brick-btn-yellow' : 'brick-btn-neutral'
            }`}
          >
            <Building2 className="w-4 h-4" />
            1.1 场景引入
          </button>
          <button
            type="button"
            onClick={() => setSubSection('abstract')}
            className={`brick-btn px-4 py-2 text-sm ${
              subSection === 'abstract' ? 'brick-btn-blue' : 'brick-btn-neutral'
            }`}
          >
            <Network className="w-4 h-4" />
            1.2 图论抽象
          </button>
        </div>
      </div>

      {subSection === 'deploy' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 flex flex-col">
            <LegoTopStuds color="yellow" count={6} />
            <div className="brick-panel flex-1 overflow-hidden flex flex-col">
              <LegoBrickHeader color="yellow" title="三步场景演进" studCount={3} />
              <div className="p-5 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <p className="text-[15px] text-slate-800 leading-relaxed font-medium">
                    乐高城市正在建设道路监控系统。每个路口安装摄像头的费用不同，一个摄像头可监控与该路口直接相连的所有道路。
                  </p>

                  <div className="space-y-2.5">
                    {SCENES.map((s) => {
                      const active = s.id === sceneIdx;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setSceneIdx(s.id)}
                          className={`w-full text-left rounded-xl border-2 border-[#25262a] p-3.5 transition-transform cursor-pointer ${
                            active
                              ? 'bg-[#fffdf8] shadow-[0_4px_0_#2f79c3] -translate-y-0.5'
                              : 'bg-white shadow-[2px_2px_0_#cfc6b1] hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 font-extrabold text-sm text-[#25262a]">
                            <span>{s.label}</span>
                            <span className="font-mono text-xs tabular-nums text-[#2f79c3]">
                              覆盖 {s.covered}/7 · 费用 {s.cost}
                            </span>
                          </div>
                          {active && (
                            <p className="text-xs sm:text-sm text-slate-700 mt-1.5 leading-relaxed">
                              {s.text}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl bg-[#e8f1fa] border-2 border-[#1c508d] px-4 py-3 text-sm font-bold text-[#1c508d] flex items-center justify-between gap-3">
                  <span>覆盖全部道路的方案有很多，如何找到成本最低的一种？</span>
                  <button
                    type="button"
                    onClick={() => setSubSection('abstract')}
                    className="brick-btn brick-btn-blue px-3 py-1.5 text-xs"
                  >
                    抽象建模
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col">
            <LegoTopStuds color="green" count={7} />
            <div className="brick-panel flex-1 overflow-hidden flex flex-col">
              <LegoBrickHeader
                color="green"
                title={scene.label}
                studCount={3}
                right={
                  <span className="font-mono text-xs font-bold text-[#35925b] tabular-nums">
                    费用 {scene.cost} · 已覆盖 {scene.covered}/7
                  </span>
                }
              />
              <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                <GraphCanvas
                  vertices={SAMPLE_VERTICES}
                  edges={SAMPLE_EDGES}
                  mode="city"
                  showCityOverlay
                  showCameras
                  selectedIds={new Set(scene.selected)}
                />
                <div className="text-xs font-bold text-slate-600 flex items-center justify-between">
                  <span>绿色道路 = 已被摄像头监控</span>
                  <span>灰色道路 = 存在监控盲区</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-4 brick-panel overflow-hidden flex flex-col">
              <LegoBrickHeader color="green" title="现实：乐高城市街景" studCount={3} compact />
              <div className="p-3.5 flex-1 flex items-center">
                <GraphCanvas
                  vertices={SAMPLE_VERTICES}
                  edges={SAMPLE_EDGES}
                  mode="city"
                  showCityOverlay
                  selectedIds={new Set([1, 4])}
                />
              </div>
            </div>

            <div className="lg:col-span-4 brick-panel overflow-hidden flex flex-col">
              <LegoBrickHeader color="blue" title="对应关系映射表" studCount={3} compact />
              <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                <div className="divide-y divide-slate-200 border-2 border-[#25262a] rounded-lg overflow-hidden">
                  {MAPPING_ROWS.map((row) => (
                    <div
                      key={row.real}
                      className="px-3 py-2 flex items-center justify-between gap-2 text-xs sm:text-sm bg-white"
                    >
                      <span className="font-extrabold text-[#25262a] flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-sm border border-[#25262a] ${row.color}`} />
                        {row.real}
                      </span>
                      <span className="text-slate-400 font-bold">→</span>
                      <span className="font-mono font-bold text-[#2f79c3] text-right">
                        {row.math}
                      </span>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={onNext}
                  className="brick-btn brick-btn-yellow w-full px-4 py-2 text-sm mt-1"
                >
                  进入 02 数学建模
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 brick-panel overflow-hidden flex flex-col">
              <LegoBrickHeader color="red" title="抽象：赋权无向图 G=(V,E)" studCount={3} compact />
              <div className="p-3.5 flex-1 flex items-center">
                <GraphCanvas
                  vertices={SAMPLE_VERTICES}
                  edges={SAMPLE_EDGES}
                  mode="model"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
