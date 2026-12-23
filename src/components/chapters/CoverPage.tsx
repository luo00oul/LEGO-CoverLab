import {useEffect, useState} from 'react';
import {ArrowRight, Pause, Play, StepForward} from 'lucide-react';
import {COURSE_INFO, SAMPLE_EDGES, SAMPLE_VERTICES, TEAM_MEMBERS} from '../../data/problemData';
import {GraphCanvas} from '../GraphCanvas';

const sequence = [1, 3, 4, 5, 7];

export function CoverPage({onStart, onChallenge}: {onStart: () => void; onChallenge: () => void}) {
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [step, setStep] = useState(1);
  const advance = () => setStep(current => (current + 1) % (sequence.length + 1));

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(advance, step === sequence.length ? 3600 : 1700);
    return () => window.clearTimeout(timer);
  }, [playing, step]);

  const selected = new Set(sequence.slice(0, step));
  const covered = SAMPLE_EDGES.filter(({u, v}) => selected.has(u) || selected.has(v)).length;
  const cost = SAMPLE_VERTICES.reduce((sum, v) => sum + (selected.has(v.id) ? v.weight : 0), 0);
  const complete = covered === SAMPLE_EDGES.length;

  return (
    <div className="cover-layout">
      <section className="cover-copy">
        <p className="flex items-center gap-3 text-sm font-bold">
          <span className="kit-number">6-2</span>
          {COURSE_INFO.university} · {COURSE_INFO.session}
        </p>
        <h1>最小权顶点覆盖<br /><span>实验室</span></h1>
        <p className="font-mono text-sm tracking-wider text-slate-600">{COURSE_INFO.titleEn}</p>
        <p className="mt-7 text-xl font-extrabold">{COURSE_INFO.tagline}</p>
        <p className="mt-2 max-w-md leading-7 text-slate-600">
          每条街道至少有一端要装摄像头。各路口的安装费用不同，试着选出总费用最低的一组，再用{COURSE_INFO.algorithm}验证答案。
        </p>
        <div className="my-7 flex flex-wrap gap-4">
          <button className="brick-btn brick-btn-red" onClick={onStart}>开始探索 <ArrowRight size={18} /></button>
          <button className="brick-btn brick-btn-neutral" onClick={onChallenge}>直接挑战</button>
        </div>
        <div className="border-t border-stone-300 pt-4 text-sm leading-6 text-slate-600">
          <p className="font-bold">{COURSE_INFO.major} · {COURSE_INFO.course}</p>
          <p>组长 {TEAM_MEMBERS.leader}　组员 {TEAM_MEMBERS.members.join('、')}</p>
        </div>
      </section>
      <section className="city-board brick-panel" aria-label="城市道路覆盖示例">
        <div className="flex flex-wrap items-center justify-between gap-2 p-4">
          <h2 className="font-black">城市路网</h2>
          <div className="flex gap-2">
            <button className="brick-btn brick-btn-neutral" onClick={() => setPlaying(value => !value)}>
              {playing ? <Pause size={15} /> : <Play size={15} />}{playing ? '暂停' : '播放'}
            </button>
            <button className="brick-btn brick-btn-yellow" onClick={() => { setPlaying(false); advance(); }}>
              <StepForward size={15} />{step === sequence.length ? '重置' : '下一步'}
            </button>
          </div>
        </div>
        <GraphCanvas vertices={SAMPLE_VERTICES} edges={SAMPLE_EDGES} mode="city"
          showCityOverlay showCameras selectedIds={selected} />
        <dl className="city-stats">
          <div><dt>摄像头</dt><dd>{step}</dd></div>
          <div><dt>覆盖道路</dt><dd>{covered} / {SAMPLE_EDGES.length}</dd></div>
          <div><dt>总费用</dt><dd>{cost}</dd></div>
        </dl>
        <p className="px-3 pb-4 text-center text-sm font-bold text-emerald-800">
          {complete ? '所有道路已覆盖' : '绿色道路已覆盖，还剩 ' + (SAMPLE_EDGES.length - covered) + ' 条'}
        </p>
      </section>
    </div>
  );
}
