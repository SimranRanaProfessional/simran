import { useState } from 'react';
import { ArrowRight, Moon, Sun, TrafficCone } from 'lucide-react';

interface HeroSectionProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/hero_city_intersection_1797312077553.jpg';

const ILLUSTRATIVE_STRIP = [
  {
    value: '35–42%',
    label: 'Simulated peak wait reduction',
    note: 'Adaptive vs. fixed 20s cycle',
  },
  {
    value: 'Zero Idle',
    label: 'Empty-road phase skipping',
    note: 'Switches when approach clears',
  },
  {
    value: '< 2.5s',
    label: 'Emergency clearance trigger',
    note: 'Safe yellow-to-green preemption',
  },
  {
    value: '4-Way Sync',
    label: 'Directional queue balancing',
    note: 'North · South · East · West',
  },
];

export function HeroSection({ theme, onToggleTheme }: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="home"
      className="border-b border-slate-200 bg-white pt-6 pb-14 sm:pt-8 sm:pb-18 dark:border-slate-800 dark:bg-[#071120]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top utility row: Project Title & Dark/Light Mode Toggle */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800/80">
          <p className="text-xs font-medium tracking-wide text-slate-600 dark:text-slate-400">
            Smart Traffic Management System <span aria-hidden="true">·</span> An Intelligent Solution to Urban Traffic Congestion
          </p>

          <div
            role="group"
            aria-label="Color Theme"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-900"
          >
            <button
              type="button"
              onClick={() => theme === 'dark' && onToggleTheme()}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                theme === 'light'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              Light
            </button>
            <button
              type="button"
              onClick={() => theme === 'light' && onToggleTheme()}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                theme === 'dark'
                  ? 'bg-slate-800 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              Dark
            </button>
          </div>
        </div>

        {/* Main Hero 2-Column Split */}
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-5">
            <div className="mb-5 flex items-center gap-3 text-xs font-medium text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
                Adaptive Signal Architecture
              </span>
              <span aria-hidden="true">·</span>
              <span>4-Way Urban Simulation</span>
            </div>

            <h1 className="font-display text-4xl font-bold tracking-tight text-slate-950 text-balance sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08] dark:text-white">
              Smart Traffic Management System
            </h1>

            <p className="mt-4 font-display text-xl font-medium text-[#0B192C] sm:text-2xl dark:text-amber-400">
              Less Waiting, Smarter Signals, Better Roads.
            </p>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Urban intersections lose thousands of commuter hours every day to rigid, fixed-time traffic lights. Our adaptive signal platform balances green phases using simulated vehicle queues, clears empty lanes early, and opens immediate priority corridors for emergency vehicles.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#solution"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#0B192C] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 whitespace-nowrap shrink-0 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                Explore Solution
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href="#simulation"
                className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-800 transition-colors duration-150 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                Open Live Simulation
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-72 w-full overflow-hidden rounded-2xl border border-slate-200 bg-[#0B192C] sm:h-96 lg:h-full lg:min-h-[420px] dark:border-slate-800">
              {!imgError ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Elevated twilight view of a busy modern four-way city intersection with active traffic signals and moving vehicles"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0B192C] via-slate-900 to-slate-800 p-8 text-center text-white">
                  <TrafficCone className="mb-3 h-10 w-10 text-amber-400" aria-hidden="true" />
                  <p className="font-display text-lg font-semibold">Urban Intersection Corridor</p>
                  <p className="mt-1 text-sm text-slate-300">Four-way adaptive signal demonstration</p>
                </div>
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071120]/85 via-[#071120]/20 to-transparent"
              />

              <div className="absolute right-0 bottom-0 left-0 flex flex-wrap items-end justify-between gap-4 p-5 sm:p-6">
                <div>
                  <p className="text-xs font-medium text-slate-300">
                    Adaptive Intersection Control
                  </p>
                  <p className="mt-0.5 font-display text-base font-semibold text-white sm:text-lg">
                    Dynamic Green-Time Allocation Across Four Approaches
                  </p>
                </div>

                {/* Explicit non-hue-only signal legend */}
                <div className="flex items-center gap-3 rounded-lg border border-white/15 bg-[#071120]/80 px-3 py-2 text-xs font-medium text-white backdrop-blur-sm">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-500" aria-hidden="true" />
                    Stop
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" aria-hidden="true" />
                    Clear
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
                    Go
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-Column Illustrative Benchmark Strip */}
        <div className="mt-10 grid grid-cols-1 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50/70 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4 dark:divide-slate-800 dark:border-slate-800 dark:bg-[#0D1A2E]">
          {ILLUSTRATIVE_STRIP.map((item) => (
            <div key={item.label} className="p-5">
              <p className="font-mono text-2xl font-semibold tracking-tight text-slate-950 tabular-nums dark:text-white">
                {item.value}
              </p>
              <p className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-200">
                {item.label}
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {item.note}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
