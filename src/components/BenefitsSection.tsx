import { Clock, Fuel, Leaf, ShieldCheck, TrendingDown } from 'lucide-react';

const BENEFITS = [
  {
    icon: TrendingDown,
    title: 'Reduce Traffic Congestion',
    impact: 'Queue balance across all four approaches',
    summary:
      'Prevent spillback on high-volume roads by dynamically shifting green allocation toward the busiest incoming lanes.',
  },
  {
    icon: Clock,
    title: 'Save Daily Travel Time',
    impact: 'Fewer unnecessary red-light stops',
    summary:
      'Eliminates idle waiting on empty intersections and coordinates adjacent signal timing along busy city corridors.',
  },
  {
    icon: Fuel,
    title: 'Reduce Fuel Consumption',
    impact: 'Less stop-and-go engine idling',
    summary:
      'Smoother intersection clearance cuts repeated braking and hard acceleration cycles that burn extra fuel.',
  },
  {
    icon: Leaf,
    title: 'Lower Urban Air Pollution',
    impact: 'Cleaner air near pedestrian crosswalks',
    summary:
      'Shorter stationary queues directly curb CO2 and particulate exhaust emissions built up at crowded junctions.',
  },
  {
    icon: ShieldCheck,
    title: 'Improve Road & Emergency Safety',
    impact: 'Faster emergency preemption corridors',
    summary:
      'Predictable yellow clearances and automated priority lanes help ambulances move safely without dangerous lane weaving.',
  },
];

export function BenefitsSection() {
  return (
    <section
      id="benefits"
      className="border-b border-slate-200 bg-slate-50 py-16 sm:py-22 dark:border-slate-800 dark:bg-[#0A1526]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-emerald-700 dark:text-emerald-400">
            System Impact · Urban Mobility Outcomes
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 text-balance sm:text-4xl dark:text-white">
            Measurable Advantages for Commuters, Cities, and Emergency Fleets
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((benefit, idx) => {
            const Icon = benefit.icon;
            return (
              <div
                key={benefit.title}
                className={`rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0F1D32] ${
                  idx === 0 ? 'lg:col-span-2' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-[#0B192C] dark:border-slate-700 dark:bg-slate-900 dark:text-emerald-400">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {benefit.impact}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-lg font-semibold text-slate-950 dark:text-white">
                  {benefit.title}
                </h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {benefit.summary}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
