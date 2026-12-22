import {useEffect, useState} from 'react';
import {ArrowRight, Play} from 'lucide-react';
import {
  COURSE_INFO,
  SAMPLE_EDGES,
  SAMPLE_VERTICES,
  TEAM_MEMBERS,
} from '../../data/problemData';
import {GraphCanvas} from '../GraphCanvas';
import {LegoBrickHeader, LegoTopStuds} from '../LegoBrickHeader';
import {LegoStudMark} from '../LegoStudMark';

interface CoverPageProps {
  onStart: () => void;
}

const DEMO_SEQUENCE = [1, 3, 4, 5, 7];

export function CoverPage({onStart}: CoverPageProps) {
  const [litCount, setLitCount] = useState(1);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLitCount((prev) => (prev >= DEMO_SEQUENCE.length ? 0 : prev + 1));
    }, 1150);
    return () => window.clearInterval(timer);
  }, []);

  const selectedIds = new Set(DEMO_SEQUENCE.slice(0, litCount));

  return (
    <div className="min-h-[calc(100vh-170px)] flex items-center">
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        {/* Left Hero Brick */}
        <div className="lg:col-span-6 flex flex-col">
          <LegoTopStuds color="yellow" count={8} />
          <div className="brick-panel flex-1 overflow-hidden flex flex-col">
            <LegoBrickHeader
              color="yellow"
              title={`${COURSE_INFO.university} · ${COURSE_INFO.major}`}
              studCount={4}
              right={
                <span className="text-xs font-black text-[#25262a]">
                  {COURSE_INFO.session}
                </span>
              }
            />
            <div className="p-7 sm:p-9 flex-1 flex flex-col justify-between gap-7">
              <div className="space-y-5">
                <div className="flex items-center gap-4">
                  <LegoStudMark size={58} />
                  <div>
                    <div className="font-display font-black text-xl text-[#2f79c3] tracking-tight">
                      {COURSE_INFO.brand}
                    </div>
                    <h1 className="text-3xl sm:text-5xl font-black text-[#25262a] leading-tight mt-0.5">
                      {COURSE_INFO.titleCn}
                    </h1>
                    <p className="font-mono text-sm sm:text-base font-bold text-slate-600 mt-1">
                      {COURSE_INFO.titleEn}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-[#f7f4ec] border-2 border-[#25262a] px-5 py-4 shadow-[3px_3px_0_#cfc6b1]">
                  <p className="text-lg sm:text-xl font-black text-[#25262a]">
                    {COURSE_INFO.tagline}
                  </p>
                  <p className="text-sm font-bold text-slate-600 mt-1.5">
                    {COURSE_INFO.course} · {COURSE_INFO.problem} · {COURSE_INFO.algorithm}
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={onStart}
                    className="brick-btn brick-btn-red px-7 py-3.5 text-base"
                  >
                    <Play className="w-5 h-5" />
                    开始探索
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>

                <div className="pt-4 border-t-2 border-slate-200 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                  <span className="font-black text-[#2f79c3]">
                    组长：{TEAM_MEMBERS.leader}
                  </span>
                  <span className="text-slate-400" aria-hidden="true">·</span>
                  <span className="font-bold text-slate-700">
                    组员：{TEAM_MEMBERS.members.join('、')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Animated LEGO City Road Network */}
        <div className="lg:col-span-6 flex flex-col">
          <LegoTopStuds color="green" count={7} />
          <div className="brick-panel flex-1 overflow-hidden flex flex-col">
            <LegoBrickHeader
              color="green"
              title="乐高城市监控覆盖示意"
              studCount={4}
              right={
                <span className="text-xs font-mono font-bold text-[#35925b] tabular-nums">
                  已点亮 {litCount} / {DEMO_SEQUENCE.length} 路口
                </span>
              }
            />
            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
              <GraphCanvas
                vertices={SAMPLE_VERTICES}
                edges={SAMPLE_EDGES}
                mode="city"
                showCityOverlay
                showCameras
                selectedIds={selectedIds}
              />
              <div className="text-xs sm:text-sm font-bold text-slate-700 flex items-center justify-between gap-2">
                <span>摄像头逐个部署，相邻道路依次变为绿色受控状态</span>
                <span className="font-mono text-[#35925b] shrink-0">
                  {litCount === DEMO_SEQUENCE.length ? '全部道路已覆盖 ✓' : '部署中…'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
