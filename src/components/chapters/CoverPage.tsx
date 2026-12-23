import {useEffect, useState} from 'react';
import {ArrowRight, Pause, Play, StepForward} from 'lucide-react';
import {COURSE_INFO, SAMPLE_EDGES, SAMPLE_VERTICES, TEAM_MEMBERS} from '../../data/problemData';

// Keep the cover schematic separate from the detailed teaching maps.
const positions: Record<number, [number, number]> = {
  1: [64, 86], 3: [64, 230], 7: [204, 52], 6: [204, 178],
  4: [356, 86], 5: [356, 230], 2: [496, 158],
};

function CityPreview({selected}: {selected: Set<number>}) {
  return (
    <svg viewBox="0 0 560 316" className="block w-full bg-[#f7f8fa]" role="img"
      aria-label={'已安装摄像头的路口：' + (Array.from(selected).join('、') || '无')}>
      {SAMPLE_EDGES.map(({u, v, street}) => {
        const [x1, y1] = positions[u];
        const [x2, y2] = positions[v];
        const active = selected.has(u) || selected.has(v);
        return (
          <line key={street} x1={x1} y1={y1} x2={x2} y2={y2}
            stroke={active ? '#268158' : '#c43c40'} strokeWidth={active ? 8 : 5}
            strokeDasharray={active ? undefined : '9 10'} strokeLinecap="round"
            className="transition-colors duration-300">
            <title>{street} · {active ? '已覆盖' : '未覆盖'}</title>
          </line>
        );
      })}
      {SAMPLE_VERTICES.map(({id, landmark, weight}) => {
        const [x, y] = positions[id];
        const active = selected.has(id);
        return (
          <g key={id} transform={`translate(${x} ${y})`}>
            <title>{landmark} · 安装费用 {weight} · {active ? '已安装' : '未安装'}</title>
            <rect x="-43" y="-32" width="86" height="70" rx="17" fill={active ? '#105639' : '#aeb6c0'} />
            <rect x="-43" y="-34" width="86" height="68" rx="17" fill={active ? '#16734b' : '#fff'}
              stroke={active ? '#105639' : '#455160'} strokeWidth="2.5" />
            <g textAnchor="middle" fill={active ? 'white' : '#202832'}>
              <text y="-4" fontSize="28" fontWeight="800">{id}</text>
              <text y="22" fontSize="22" fontWeight="600">w={weight}</text>
            </g>
            {active && (
              <g transform="translate(38 -29)">
                <circle r="11" fill="#fff" stroke="#28332c" strokeWidth="2" />
                <path d="M-5 0l3 3 7-7" fill="none" stroke="#28332c" strokeWidth="2.5"
                  strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
          </g>
        );
      })}
      <g fontSize="21" fontWeight="600" fill="#38443d">
        <circle cx="87" cy="287" r="8" fill="#20774b" />
        <text x="103" y="293">已安装</text>
        <path d="M229 287h32" stroke="#268158" strokeWidth="6" strokeLinecap="round" />
        <text x="271" y="293">已覆盖</text>
        <path d="M391 287h32" stroke="#c43c40" strokeWidth="4" strokeDasharray="7 5" />
        <text x="433" y="293">未覆盖</text>
      </g>
    </svg>
  );
}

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
          <button className="brick-btn brick-btn-blue" onClick={onStart}>开始探索 <ArrowRight size={18} /></button>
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
            <button className="brick-btn brick-btn-blue" onClick={() => { setPlaying(false); advance(); }}>
              <StepForward size={15} />{step === sequence.length ? '重置' : '下一步'}
            </button>
          </div>
        </div>
        <CityPreview selected={selected} />
        <dl className="city-stats">
          <div><dt>摄像头</dt><dd>{step}</dd></div>
          <div><dt>覆盖道路</dt><dd>{covered} / {SAMPLE_EDGES.length}</dd></div>
          <div><dt>总费用</dt><dd>{cost}</dd></div>
        </dl>
        <p className={`px-3 pb-4 text-center text-sm font-bold ${complete ? "text-emerald-800" : "text-red-700"}`}>
          {complete ? '所有道路已覆盖' : '还剩 ' + (SAMPLE_EDGES.length - covered) + ' 条道路未覆盖'}
        </p>
      </section>
    </div>
  );
}
