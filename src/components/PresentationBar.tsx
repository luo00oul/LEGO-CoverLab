import {Maximize2, Minimize2, RotateCcw, X} from 'lucide-react';
import {useState} from 'react';
import {CHAPTERS} from '../data/problemData';

interface PresentationBarProps {
  activePage: number;
  onNavigate: (idx: number) => void;
  onExit: () => void;
}

export function PresentationBar({
  activePage,
  onNavigate,
  onExit,
}: PresentationBarProps) {
  const [isFs, setIsFs] = useState(Boolean(document.fullscreenElement));

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFs(true);
      } else {
        await document.exitFullscreen();
        setIsFs(false);
      }
    } catch {
      // Fullscreen may be restricted inside embedded iframes
    }
  };

  return (
    <div className="sticky top-0 z-40 border-b-2 border-[#25262a] bg-[#25262a] px-4 py-2.5 text-white">
      <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-bold text-[#f6c823] whitespace-nowrap">
            课堂展示模式
          </span>
          <span className="text-white/30" aria-hidden="true">|</span>
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => onNavigate(0)}
              className={`min-h-[34px] rounded px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activePage === 0
                  ? 'bg-[#e74636] text-white'
                  : 'bg-white/10 text-white/80 hover:bg-white/20 hover:text-white'
              }`}
            >
              首页
            </button>
            {CHAPTERS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => onNavigate(ch.id)}
                className={`min-h-[34px] rounded px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  activePage === ch.id
                    ? 'bg-[#e74636] text-white'
                    : 'bg-white/10 text-white/80 hover:bg-white/20 hover:text-white'
                }`}
              >
                {ch.shortLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate(0)}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded border border-[#f6c823] bg-[#f6c823] px-3 py-1 text-xs font-bold text-[#2b271e] hover:bg-[#e5b817] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            回到首页
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded border border-white/30 bg-white/10 px-3 py-1 text-xs font-bold text-white hover:bg-white/20 cursor-pointer whitespace-nowrap"
          >
            {isFs ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            {isFs ? '退出全屏' : '全屏 (F)'}
          </button>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded border border-white/30 bg-[#e74636] px-3 py-1 text-xs font-bold text-white hover:bg-[#d3392a] cursor-pointer whitespace-nowrap"
          >
            <X className="h-3.5 w-3.5" />
            退出演示 (Esc)
          </button>
        </div>
      </div>
    </div>
  );
}
