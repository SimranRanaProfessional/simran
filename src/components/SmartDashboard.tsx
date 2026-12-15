import { LogOut, UserCheck } from 'lucide-react';
import { AuthUser, AuthViewMode } from '../types/auth';
import {
  AiDecisionEntry,
  Axis,
  COMPARISON_ROWS,
  ControlMode,
  Direction,
  DIRECTIONS,
  RoadTelemetry,
  SignalColor,
  WaitHistoryPoint,
} from '../types/traffic';

interface SmartDashboardProps {
  authUser: AuthUser | null;
  onOpenAuth: (mode: AuthViewMode) => void;
  onLogout: () => void;
  mode: ControlMode;
  activeAxis: Axis;
  phaseColor: 'green' | 'yellow';
  phaseRemaining: number;
  emergencyDirection: Direction | null;
  roadTelemetry: Record<Direction, RoadTelemetry>;
  summary: {
    totalVehiclesOnRoads: number;
    totalQueued: number;
    totalCleared: number;
    avgWaitAll: number;
    congestionLevel: 'Low' | 'Moderate' | 'High';
  };
  waitHistory: WaitHistoryPoint[];
  aiDecisions: AiDecisionEntry[];
}

function SignalText({ signal }: { signal: SignalColor }) {
  if (signal === 'green') {
    return (
      <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
        GREEN · GO
      </span>
    );
  }
  if (signal === 'yellow') {
    return (
      <span className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-400">
        YELLOW · CLEAR
      </span>
    );
  }
  return (
    <span className="font-mono text-xs font-semibold text-red-600 dark:text-red-400">
      RED · STOP
    </span>
  );
}

function WaitReductionChart({ data }: { data: WaitHistoryPoint[] }) {
  const width = 640;
  const height = 240;
  const padLeft = 46;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 34;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const maxY = 50;

  const safeData = data.length >= 2 ? data : [
    { tick: 0, smartWaitSec: 12, fixedWaitSec: 26, queuedTotal: 4 },
    { tick: 1, smartWaitSec: 11, fixedWaitSec: 28, queuedTotal: 4 },
  ];

  const getX = (idx: number) =>
    padLeft + (idx / Math.max(1, safeData.length - 1)) * plotW;

  const getY = (val: number) =>
    padTop + plotH - (Math.min(maxY, Math.max(0, val)) / maxY) * plotH;

  const fixedPoints = safeData.map((d, i) => `${getX(i).toFixed(1)},${getY(d.fixedWaitSec).toFixed(1)}`).join(' ');
  const smartPoints = safeData.map((d, i) => `${getX(i).toFixed(1)},${getY(d.smartWaitSec).toFixed(1)}`).join(' ');

  const smartAreaPath = `M ${getX(0).toFixed(1)},${(padTop + plotH).toFixed(1)} L ${safeData
    .map((d, i) => `${getX(i).toFixed(1)},${getY(d.smartWaitSec).toFixed(1)}`)
    .join(' L ')} L ${getX(safeData.length - 1).toFixed(1)},${(padTop + plotH).toFixed(1)} Z`;

  const latest = safeData[safeData.length - 1];
  const reductionPct =
    latest.fixedWaitSec > 0
      ? Math.max(0, Math.round(((latest.fixedWaitSec - latest.smartWaitSec) / latest.fixedWaitSec) * 100))
      : 0;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
            Simulated Waiting-Time Reduction
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Simulated average intersection wait (seconds) comparing fixed cycle vs. AI adaptive timing
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
          <span className="inline-flex items-center gap-1.5 text-red-600 dark:text-red-400">
            <span className="h-0.5 w-4 bg-red-500" aria-hidden="true" />
            Traditional Fixed ({latest.fixedWaitSec.toFixed(1)}s)
          </span>
          <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
            <span className="h-0.5 w-4 bg-emerald-500" aria-hidden="true" />
            AI Adaptive ({latest.smartWaitSec.toFixed(1)}s)
          </span>
          <span className="font-mono font-semibold text-slate-900 tabular-nums dark:text-white">
            -{reductionPct}% wait
          </span>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#091324]">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="Line graph showing simulated waiting-time reduction with AI adaptive signals compared to traditional fixed timers"
          className="h-56 w-full"
        >
          {/* Horizontal gridlines */}
          {[0, 10, 20, 30, 40, 50].map((val) => {
            const y = getY(val);
            return (
              <g key={val}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-800"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  className="fill-slate-400 dark:fill-slate-500"
                >
                  {val}s
                </text>
              </g>
            );
          })}

          {/* Adaptive area fill */}
          <path d={smartAreaPath} fill="#10B981" opacity="0.12" />

          {/* Traditional Fixed line */}
          <polyline
            fill="none"
            stroke="#EF4444"
            strokeWidth="2.5"
            strokeDasharray="6 4"
            points={fixedPoints}
          />

          {/* Smart Adaptive line */}
          <polyline
            fill="none"
            stroke="#10B981"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={smartPoints}
          />

          {/* Latest data markers */}
          <circle
            cx={getX(safeData.length - 1)}
            cy={getY(latest.fixedWaitSec)}
            r="4"
            fill="#EF4444"
          />
          <circle
            cx={getX(safeData.length - 1)}
            cy={getY(latest.smartWaitSec)}
            r="4.5"
            fill="#10B981"
          />

          {/* X-axis label */}
          <text
            x={padLeft + plotW / 2}
            y={height - 8}
            textAnchor="middle"
            fontSize="10"
            fontFamily="Plus Jakarta Sans, sans-serif"
            className="fill-slate-500 dark:fill-slate-400"
          >
            Simulated Signal Cycles Over Time (Rolling Window)
          </text>
        </svg>
      </div>
    </div>
  );
}

export function SmartDashboard({
  authUser,
  onOpenAuth,
  onLogout,
  mode,
  activeAxis,
  phaseColor,
  phaseRemaining,
  emergencyDirection,
  roadTelemetry,
  summary,
  waitHistory,
  aiDecisions,
}: SmartDashboardProps) {
  const activeAxisLabel = activeAxis === 'ns' ? 'North–South Green Axis' : 'East–West Green Axis';

  return (
    <section
      id="analytics"
      className="border-b border-slate-200 bg-slate-50 py-16 sm:py-22 dark:border-slate-800 dark:bg-[#0A1526]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Operator Session Bar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3.5 dark:border-slate-800 dark:bg-[#0F1D32]">
          {authUser ? (
            <>
              <div className="flex items-center gap-3">
                <UserCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-slate-950 dark:text-white">
                    Welcome, {authUser.fullName}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {authUser.email} <span aria-hidden="true">·</span> {authUser.authMode}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onLogout}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-4 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Logout
              </button>
            </>
          ) : (
            <>
              <div>
                <p className="text-sm font-semibold text-slate-950 dark:text-white">
                  Operator Dashboard Access
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Demo Authentication Mode <span aria-hidden="true">·</span> Sign in or create an account to link your operator session.
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onOpenAuth('signin')}
                  className="inline-flex min-h-10 items-center rounded-lg bg-[#0B192C] px-4 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="inline-flex min-h-10 items-center rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  Sign Up
                </button>
              </div>
            </>
          )}
        </div>

        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end dark:border-slate-800">
          <div>
            <p className="text-xs font-semibold tracking-wide text-emerald-700 dark:text-emerald-400">
              Smart Dashboard <span aria-hidden="true">·</span> Simulated Telemetry &amp; AI Optimization
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 text-balance sm:text-4xl dark:text-white">
              Intersection Analytics &amp; Signal Comparison
            </h2>
          </div>

          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Data reflects the live simulation state above · Simulated benchmark values
          </p>
        </div>

        {/* 4-Card KPI Summary Strip */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F1D32]">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Current Signal Status
            </p>
            <p className="mt-2 font-display text-lg font-bold text-slate-950 dark:text-white">
              {activeAxisLabel}
            </p>
            <p className="mt-1 font-mono text-xs text-slate-600 tabular-nums dark:text-slate-300">
              {phaseColor.toUpperCase()} · {phaseRemaining.toFixed(1)}s remaining
              {emergencyDirection ? ` · EMS: ${emergencyDirection.toUpperCase()}` : ''}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F1D32]">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Active Vehicles &amp; Throughput
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-slate-950 tabular-nums dark:text-white">
              {summary.totalVehiclesOnRoads}{' '}
              <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
                on roads
              </span>
            </p>
            <p className="mt-1 font-mono text-xs text-slate-600 tabular-nums dark:text-slate-300">
              {summary.totalCleared} vehicles cleared · {summary.totalQueued} queued
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F1D32]">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Simulated Average Wait Time
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-slate-950 tabular-nums dark:text-white">
              {summary.avgWaitAll.toFixed(1)}s
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              Controller: {mode === 'smart' ? 'AI Adaptive Optimization' : 'Fixed 16s Cycle'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F1D32]">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Estimated Congestion Level
            </p>
            <p
              className={`mt-2 font-display text-2xl font-bold ${
                summary.congestionLevel === 'High'
                  ? 'text-red-600 dark:text-red-400'
                  : summary.congestionLevel === 'Moderate'
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-emerald-700 dark:text-emerald-400'
              }`}
            >
              {summary.congestionLevel}
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              Derived from live simulated queue depth
            </p>
          </div>
        </div>

        {/* Road Telemetry Table + AI Optimization Decision Feed */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-[#0F1D32]">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                Road-by-Road Simulated Status
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                4 Approaches
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-3 pr-4">Road</th>
                    <th className="py-3 pr-4">Signal State</th>
                    <th className="py-3 pr-4">Density</th>
                    <th className="py-3 pr-4 text-right">Vehicles Queued</th>
                    <th className="py-3 pr-4 text-right">Avg Wait</th>
                    <th className="py-3 text-right">Cleared</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {DIRECTIONS.map((dir) => {
                    const r = roadTelemetry[dir];
                    return (
                      <tr key={dir}>
                        <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-white">
                          {r.label}
                        </td>
                        <td className="py-3.5 pr-4">
                          <SignalText signal={r.signal} />
                        </td>
                        <td className="py-3.5 pr-4 font-medium text-slate-700 dark:text-slate-300">
                          {r.density}
                        </td>
                        <td className="py-3.5 pr-4 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                          {r.queueCount}
                        </td>
                        <td className="py-3.5 pr-4 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                          {r.avgWaitSeconds.toFixed(1)}s
                        </td>
                        <td className="py-3.5 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                          {r.clearedCount}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* AI Optimization Decision Feed */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-5 dark:border-slate-800 dark:bg-[#0F1D32]">
            <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
              AI Signal Optimization Decisions
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Live reasoning log from the adaptive timing engine
            </p>

            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {aiDecisions.map((entry) => (
                <div key={entry.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {entry.reason}
                    </span>
                    <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                      {entry.timeLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-emerald-700 dark:text-emerald-400">
                    {entry.action}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Visual Graph + Traditional vs Smart Comparison */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-6 dark:border-slate-800 dark:bg-[#0F1D32]">
            <WaitReductionChart data={waitHistory} />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-6 dark:border-slate-800 dark:bg-[#0F1D32]">
            <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
              Traditional vs. Smart Traffic Signals
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Architectural comparison across urban intersection performance criteria
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[460px] text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2.5 pr-3">Metric</th>
                    <th className="py-2.5 pr-3 text-red-600 dark:text-red-400">Traditional Fixed</th>
                    <th className="py-2.5 text-emerald-700 dark:text-emerald-400">Smart Adaptive</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.criterion}>
                      <td className="py-3 pr-3 font-semibold text-slate-900 dark:text-white">
                        {row.criterion}
                      </td>
                      <td className="py-3 pr-3 text-slate-600 dark:text-slate-400">
                        {row.traditional}
                      </td>
                      <td className="py-3 font-medium text-slate-800 dark:text-slate-200">
                        {row.smart}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
