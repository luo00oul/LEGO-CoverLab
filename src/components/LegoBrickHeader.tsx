import type {ReactNode} from 'react';

export type BrickColor = 'blue' | 'yellow' | 'green' | 'red' | 'orange' | 'dark';

const DOT_COLOR_MAP: Record<BrickColor, string> = {
  red: '#e74636',
  yellow: '#f6c823',
  blue: '#2f79c3',
  green: '#35925b',
  orange: '#f6c823',
  dark: '#25262a',
};

interface LegoBrickHeaderProps {
  color: BrickColor;
  title: ReactNode;
  right?: ReactNode;
  studCount?: number;
  compact?: boolean;
}

/**
 * Clean cream instruction-sheet panel header matching the LEGO HuffmanLab series:
 * warm #f7f4ec inset bar, subtle 2px #25262a bottom rule, and a crisp brick color pip.
 */
export function LegoBrickHeader({
  color,
  title,
  right,
  compact = false,
}: LegoBrickHeaderProps) {
  return (
    <div
      className={`bg-[#f7f4ec] text-[#25262a] border-b-2 border-[#25262a] rounded-t-[8px] flex items-center justify-between gap-3 ${
        compact ? 'px-3.5 py-2' : 'px-4 py-2.5'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span
          aria-hidden="true"
          style={{backgroundColor: DOT_COLOR_MAP[color]}}
          className="block h-3.5 w-3.5 rounded-[3px] border-2 border-[#25262a] shrink-0"
        />
        <div className={`font-extrabold truncate ${compact ? 'text-sm' : 'text-[15px]'}`}>
          {title}
        </div>
      </div>
      {right && <div className="shrink-0 flex items-center gap-2">{right}</div>}
    </div>
  );
}

/**
 * Kept as a subtle empty spacer so existing imports stay clean without loud protruding toy bars.
 */
export function LegoTopStuds(_props: {
  color: BrickColor;
  count?: number;
  className?: string;
}) {
  return null;
}
