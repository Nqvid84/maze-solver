interface MazeLegendProps {
  showSearchStates?: boolean;
}

interface LegendItem {
  label: string;
  swatchClass: string;
  letter?: string;
}

const EDITOR_ITEMS: LegendItem[] = [
  { label: 'Start', swatchClass: 'bg-emerald-600 text-white', letter: 'S' },
  { label: 'Goal', swatchClass: 'bg-red-600 text-white', letter: 'G' },
  { label: 'Wall', swatchClass: 'bg-slate-800' },
  { label: 'Path', swatchClass: 'bg-white border border-slate-300' },
];

const SEARCH_ITEMS: LegendItem[] = [
  { label: 'Frontier (Open)', swatchClass: 'bg-sky-400' },
  { label: 'Explored', swatchClass: 'bg-indigo-200' },
  { label: 'Current', swatchClass: 'bg-amber-500' },
  { label: 'Solution Path', swatchClass: 'bg-amber-200 border border-amber-500' },
];

export function MazeLegend({ showSearchStates = false }: MazeLegendProps) {
  const items = showSearchStates
    ? [...EDITOR_ITEMS, ...SEARCH_ITEMS]
    : EDITOR_ITEMS;

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-1.5">
          <span
            className={`inline-flex h-4 w-4 items-center justify-center rounded-sm text-[10px] font-bold leading-none ${item.swatchClass}`}
            aria-hidden="true"
          >
            {item.letter ?? ''}
          </span>
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
}
