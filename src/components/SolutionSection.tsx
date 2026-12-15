import { useState } from 'react';
import { Activity, Camera, GitMerge, Siren, TimerReset } from 'lucide-react';

const SENSOR_IMAGE_PATH = '/src/assets/images/smart_signal_sensor_1797312079186.jpg';

const SOLUTION_PILLARS = [
  {
    number: '01',
    icon: Activity,
    title: 'Density-Adaptive Signal Timing',
    detail:
      'Green durations scale dynamically to queue demand—allocating shorter cycles during light flow and extending phases for heavily loaded approaches.',
  },
  {
    number: '02',
    icon: Camera,
    title: 'Simulated Optical & Sensor Queue Detection',
    detail:
      'Roadway sensors and edge vision count waiting vehicles per lane, eliminating guesswork before the controller commits to the next phase.',
  },
  {
    number: '03',
    icon: Siren,
    title: 'Emergency Vehicle Preemption',
    detail:
      'Detects approaching ambulances or fire units and triggers a rapid, safe yellow transition to clear a green corridor immediately.',
  },
  {
    number: '04',
    icon: TimerReset,
    title: 'Zero Wasted Green on Empty Roads',
    detail:
      'When an active lane clears out while cross-traffic waits, the controller ends the phase early instead of forcing drivers to stare at an empty road.',
  },
  {
    number: '05',
    icon: GitMerge,
    title: 'Corridor-Wide Signal Synchronization',
    detail:
      'Neighboring intersections share departure timing offsets so vehicle platoons travel smoothly along arterial corridors with fewer stops.',
  },
];

export function SolutionSection() {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="solution"
      className="border-b border-slate-200 bg-white py-16 sm:py-22 dark:border-slate-800 dark:bg-[#071120]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Left Sticky Architectural Visual Column */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-wide text-emerald-700 dark:text-emerald-400">
              Our Smart Solution · Adaptive Control Architecture
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 text-balance sm:text-4xl dark:text-white">
              Signals That Respond to Real Demand, Not Blind Timers
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Instead of forcing every intersection through static countdowns, the Smart Traffic Management System continuously evaluates simulated lane queues and emergency alerts to compute optimal phase switches every second.
            </p>

            <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-[#0F1D32]">
              <div className="aspect-[4/3] w-full overflow-hidden">
                {!imgError ? (
                  <img
                    src={SENSOR_IMAGE_PATH}
                    alt="Smart traffic signal mast equipped with optical camera and LiDAR sensor unit"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-[#0B192C] p-6 text-center text-white">
                    <Camera className="mb-2 h-8 w-8 text-emerald-400" aria-hidden="true" />
                    <p className="font-display text-base font-semibold">Optical & LiDAR Signal Unit</p>
                  </div>
                )}
              </div>
              <div className="border-t border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-[#0B1628]">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Edge Perception Concept <span aria-hidden="true">·</span> Simulated in Interactive Sandbox Below
                </p>
                <p className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-200">
                  Overhead sensor mast estimates approach density and vehicle queue length before each phase decision.
                </p>
              </div>
            </div>
          </div>

          {/* Right Numbered Engineering Capabilities */}
          <div className="lg:col-span-7">
            <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-slate-50/50 dark:divide-slate-800 dark:border-slate-800 dark:bg-[#0D1A2E]">
              {SOLUTION_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.number}
                    className="flex flex-col gap-4 p-6 sm:flex-row sm:items-start sm:gap-6"
                  >
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono text-sm font-semibold text-slate-400 tabular-nums dark:text-slate-500">
                        {pillar.number}
                      </span>
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0B192C] dark:border-slate-700 dark:bg-slate-900 dark:text-emerald-400">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                    </div>

                    <div>
                      <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                        {pillar.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {pillar.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
