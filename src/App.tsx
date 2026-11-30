import { useState } from 'react';
import { Header } from './components/Header';
import { Step1Builder } from './components/Step1Builder';
import { Step2Visualizer } from './components/Step2Visualizer';
import { buildPresetMaze } from './maze/presets';
import type { MazeGrid } from './types/maze';

export function App() {
  const [step, setStep] = useState<1 | 2>(1);
  const [grid, setGrid] = useState<MazeGrid>(() =>
    buildPresetMaze('concave-trap', 21, 21)
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header currentStep={step} onSelectStep={setStep} />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {step === 1 ? (
          <Step1Builder
            grid={grid}
            onGridChange={setGrid}
            onProceedToVisualize={() => setStep(2)}
          />
        ) : (
          <Step2Visualizer
            grid={grid}
            onBackToEditor={() => setStep(1)}
          />
        )}
      </main>
    </div>
  );
}

export default App;
