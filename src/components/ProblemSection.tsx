import { ILLUSTRATIVE_PROBLEMS } from '../types/traffic';

export function ProblemSection() {
  return (
    <section
      id="problems"
      className="border-b border-slate-200 bg-slate-50 py-16 sm:py-22 dark:border-slate-800 dark:bg-[#0A1526]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 lg:flex-row lg:items-end dark:border-slate-800">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-red-600 dark:text-red-400">
              Problem Statement · Traditional Fixed-Timer Signals
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 text-balance sm:text-4xl dark:text-white">
              Why Conventional Traffic Lights Cause Daily Gridlock
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Standard traffic controllers run blind countdown loops. Figures below are illustrative urban mobility benchmarks used to model typical fixed-signal inefficiencies.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {ILLUSTRATIVE_PROBLEMS.map((item) => (
            <article
              key={item.number}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors duration-150 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0F1D32] dark:hover:border-slate-700"
            >
              <div>
                <div className="flex items-baseline justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
                  <span className="font-mono text-sm font-semibold text-slate-400 tabular-nums dark:text-slate-500">
                    {item.number}
                  </span>
                  <span className="font-mono text-base font-semibold text-red-600 tabular-nums dark:text-red-400">
                    {item.metric}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-lg font-semibold text-slate-950 dark:text-white">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.description}
                </p>
              </div>

              <p className="mt-5 text-xs text-slate-500 dark:text-slate-400">
                {item.metricLabel}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
