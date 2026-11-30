import { Compass } from 'lucide-react';

interface HeaderProps {
  currentStep: 1 | 2;
  onSelectStep: (step: 1 | 2) => void;
}

export function Header({ currentStep, onSelectStep }: HeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
              Maze Solver — AI Search Visualizer
            </h1>
            <p className="text-xs text-slate-500">
              Grid Pathfinding &amp; Comparative Analysis (BFS, DFS, A*)
            </p>
          </div>
        </div>

        <nav
          aria-label="Workflow Steps"
          className="flex items-center gap-2 self-start sm:self-auto"
        >
          <button
            type="button"
            onClick={() => onSelectStep(1)}
            className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
              currentStep === 1
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-full text-xs font-semibold ${
                currentStep === 1
                  ? 'bg-white text-slate-900'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              1
            </span>
            Build &amp; Edit Maze
          </button>

          <span className="text-slate-300" aria-hidden="true">
            /
          </span>

          <button
            type="button"
            onClick={() => onSelectStep(2)}
            className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
              currentStep === 2
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-full text-xs font-semibold ${
                currentStep === 2
                  ? 'bg-white text-slate-900'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              2
            </span>
            Visualize &amp; Compare
          </button>
        </nav>
      </div>
    </header>
  );
}
