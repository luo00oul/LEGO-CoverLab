/**
 * Series-matching red LEGO brick badge with C emblem (matching LEGO HuffmanLab's H badge).
 */
export function LegoStudMark({size = 32}: {size?: number}) {
  return (
    <span
      aria-hidden="true"
      style={{width: size, height: size, fontSize: Math.round(size * 0.44)}}
      className="relative inline-flex shrink-0 items-center justify-center rounded-md border-2 border-[#25262a] bg-[#e74636] font-extrabold text-white shadow-[2px_2px_0_#25262a] select-none"
    >
      C
    </span>
  );
}
