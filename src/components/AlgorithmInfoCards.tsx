import { ALGORITHM_ORDER } from '../algorithms/runner';
import { ALGORITHM_INFO } from '../data/algorithmInfo';

export function AlgorithmInfoCards() {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-base font-semibold text-slate-900">
          Algorithm Theory &amp; Reference
        </h2>
        <p className="text-xs text-slate-500">
          Complexity bounds and behavioral properties on finite 4-connected
          grid mazes (V = cells, E = transitions).
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {ALGORITHM_ORDER.map((id) => {
          const info = ALGORITHM_INFO[id];
          return (
            <article
              key={id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">
                    {info.name}
                  </h3>
                  <span
                    className={`rounded border px-2 py-0.5 text-xs font-semibold ${info.accentBadgeClass}`}
                  >
                    {info.shortName}
                  </span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {info.strategy}
                </p>

                <dl className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Data Structure</dt>
                    <dd className="font-medium text-slate-900">
                      {info.dataStructure}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Time Complexity</dt>
                    <dd className="font-mono font-medium text-slate-900">
                      {info.timeComplexity}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Space Complexity</dt>
                    <dd className="font-mono font-medium text-slate-900">
                      {info.spaceComplexity}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Completeness</dt>
                    <dd className="font-medium text-slate-900">
                      {info.complete}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Optimality</dt>
                    <dd className="font-medium text-slate-900">
                      {info.optimal}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Evaluation</dt>
                    <dd className="text-right font-mono text-[11px] text-slate-800">
                      {info.evaluationFunction}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-3 text-xs">
                <div>
                  <h4 className="font-semibold text-emerald-700">Strengths</h4>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-600">
                    {info.strengths.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-700">Limitations</h4>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-600">
                    {info.limitations.map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
