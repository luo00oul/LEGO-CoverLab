import {useCallback, useEffect, useState} from 'react';
import {AnimatePresence, motion, MotionConfig} from 'framer-motion';
import {ArrowLeft, ArrowRight, Presentation} from 'lucide-react';
import {CHAPTERS, COURSE_INFO} from './data/problemData';
import {PresentationBar} from './components/PresentationBar';
import {CoverPage} from './components/chapters/CoverPage';
import {IntroChapter} from './components/chapters/IntroChapter';
import {ModelingChapter} from './components/chapters/ModelingChapter';
import {ChallengeChapter} from './components/chapters/ChallengeChapter';
import {DesignChapter} from './components/chapters/DesignChapter';
import {AlgorithmChapter} from './components/chapters/AlgorithmChapter';
import {AnalysisChapter} from './components/chapters/AnalysisChapter';

export default function App() {
  // 0 = Home Cover, 1..6 = Chapters 01..06
  const [pageIdx, setPageIdx] = useState(0);
  const [presentationMode, setPresentationMode] = useState(false);

  const maxIdx = CHAPTERS.length;

  const goTo = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(maxIdx, idx));
      setPageIdx(clamped);
      window.scrollTo({top: 0, behavior: 'smooth'});
    },
    [maxIdx],
  );

  const goNext = useCallback(() => {
    goTo(pageIdx < maxIdx ? pageIdx + 1 : 0);
  }, [pageIdx, maxIdx, goTo]);

  const goPrev = useCallback(() => {
    goTo(pageIdx > 0 ? pageIdx - 1 : 0);
  }, [pageIdx, goTo]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      if (presentationMode) {
        if (e.key === 'Escape') {
          setPresentationMode(false);
          if (document.fullscreenElement) {
            document.exitFullscreen().catch(() => {});
          }
          return;
        }
        if (e.key === 'f' || e.key === 'F') {
          e.preventDefault();
          if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(() => {});
          } else {
            document.exitFullscreen().catch(() => {});
          }
          return;
        }
      }
      if (e.key === 'PageDown' && pageIdx < maxIdx) {
        e.preventDefault();
        goTo(pageIdx + 1);
        return;
      }
      if (e.key === 'PageUp' && pageIdx > 0) {
        e.preventDefault();
        goTo(pageIdx - 1);
        return;
      }
      if (pageIdx === 5) return;
      if (e.key === 'ArrowRight' && pageIdx < maxIdx) {
        e.preventDefault();
        goTo(pageIdx + 1);
      } else if (e.key === 'ArrowLeft' && pageIdx > 0) {
        e.preventDefault();
        goTo(pageIdx - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pageIdx, maxIdx, goTo, presentationMode]);

  return (
    <MotionConfig reducedMotion="user">
      <div className={`${pageIdx === 0 || pageIdx === 5 ? "lab-view" : ""} min-h-screen flex flex-col ${presentationMode ? 'presentation-mode' : ''}`}>
        {/* Presentation Mode Bar OR Exact Series 3-Zone Cream Top Bar */}
        {presentationMode ? (
          <PresentationBar
            activePage={pageIdx}
            onNavigate={goTo}
            onExit={() => {
              setPresentationMode(false);
              if (document.fullscreenElement) {
                document.exitFullscreen().catch(() => {});
              }
            }}
          />
        ) : (
          <header className="sticky top-0 z-30 border-b-2 border-[#25262a] bg-[#f4f1e9]/95 backdrop-blur-xs">
            <div className="mx-auto flex max-w-[1480px] items-center justify-between gap-2 px-3 py-3 md:px-6">
              {/* Zone 1: Exact series red square brick badge + wordmark */}
              <button
                type="button"
                onClick={() => goTo(0)}
                className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-[#25262a] whitespace-nowrap shrink-0 cursor-pointer"
                title="返回首页"
              >
                <span
                  aria-hidden="true"
                  className="relative flex h-8 w-8 items-center justify-center rounded-md border-2 border-[#25262a] bg-[#e74636] text-xs font-extrabold text-white shadow-[2px_2px_0_#25262a]"
                >
                  <span className="brand-studs" />
                </span>
                <span>
                  LEGO <span className="text-[#e74636]">CoverLab</span>
                </span>
              </button>

              {/* Zone 2: Clean single-line text nav with #e74636 underline */}
              <nav
                aria-label="主导航"
                className="hidden xl:flex items-center gap-5 text-sm font-bold text-[#53535a]"
              >
                {CHAPTERS.map((ch) => {
                  const active = pageIdx === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => goTo(ch.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'text-[#25262a] after:absolute after:inset-x-0 after:-bottom-1 after:h-[3px] after:rounded-full after:bg-[#e74636]'
                          : 'hover:text-[#25262a]'
                      }`}
                    >
                      {ch.code} {ch.label}
                    </button>
                  );
                })}
              </nav>

              {/* Zone 3: Exact series yellow "演示模式" button */}
              <div className="flex items-center shrink-0">
                <button
                  type="button"
                  onClick={() => setPresentationMode(true)}
                  className="lego-btn lego-btn-yellow text-xs md:text-sm"
                >
                  <Presentation className="h-4 w-4" />
                  演示模式
                </button>
              </div>
            </div>

            {/* Mobile / Tablet scrollable nav strip */}
            <nav
              aria-label="移动端导航"
              className="flex items-center gap-4 overflow-x-auto border-t border-[#25262a]/15 px-4 py-2 text-xs font-bold text-[#53535a] xl:hidden"
            >
              <button
                type="button"
                onClick={() => goTo(0)}
                aria-current={pageIdx === 0 ? 'page' : undefined}
                className={`min-h-[34px] inline-flex items-center whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  pageIdx === 0
                    ? 'border-[#e74636] text-[#25262a]'
                    : 'border-transparent hover:text-[#25262a]'
                }`}
              >
                首页
              </button>
              {CHAPTERS.map((ch) => {
                const active = pageIdx === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => goTo(ch.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`min-h-[34px] inline-flex items-center whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                      active
                        ? 'border-[#e74636] text-[#25262a]'
                        : 'border-transparent hover:text-[#25262a]'
                    }`}
                  >
                    {ch.code} {ch.shortLabel}
                  </button>
                );
              })}
            </nav>
          </header>
        )}

        {/* Main Content Workspace */}
        <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 py-6 md:px-6 md:py-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={pageIdx}
              initial={{opacity: 0, y: 10}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -6}}
              transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
            >
              {pageIdx === 0 && <CoverPage onStart={() => goTo(1)} onChallenge={() => goTo(3)} />}
              {pageIdx === 1 && <IntroChapter onNext={() => goTo(2)} />}
              {pageIdx === 2 && <ModelingChapter onNext={() => goTo(3)} />}
              {pageIdx === 3 && <ChallengeChapter onNext={() => goTo(4)} />}
              {pageIdx === 4 && <DesignChapter onNext={() => goTo(5)} />}
              {pageIdx === 5 && <AlgorithmChapter />}
              {pageIdx === 6 && <AnalysisChapter />}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Clean Minimal Series Footer */}
        {!presentationMode && (
          <footer className="mt-8 border-t-2 border-[#25262a]/20 bg-[#f4f1e9]/90 px-4 py-4 text-xs text-[#53535a]">
            <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span>
                  {COURSE_INFO.brand} · {COURSE_INFO.university}{COURSE_INFO.course} · {COURSE_INFO.session}
                </span>
                <span className="hidden sm:inline text-[#6e6c73]">
                  · {pageIdx === 5 ? 'PageUp/PageDown 翻页' : '键盘 ← / → 翻页'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={pageIdx === 0}
                  className="lego-btn lego-btn-neutral !min-h-[34px] !px-3 !py-1 text-xs"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  上一页
                </button>
                <span className="font-mono font-bold tabular-nums text-[#25262a] px-2">
                  {pageIdx === 0 ? '首页' : `${String(pageIdx).padStart(2, '0')} / 06`}
                </span>
                <button
                  type="button"
                  onClick={goNext}
                  className="lego-btn lego-btn-neutral !min-h-[34px] !px-3 !py-1 text-xs"
                >
                  {pageIdx === maxIdx ? '返回首页' : '下一页'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </footer>
        )}
      </div>
    </MotionConfig>
  );
}
