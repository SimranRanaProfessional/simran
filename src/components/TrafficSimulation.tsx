import { useState } from 'react';
import { Play, RotateCcw, Siren, Square } from 'lucide-react';
import {
  ControlMode,
  DensityLevel,
  Direction,
  DIRECTIONS,
  DIRECTION_LABELS,
  RoadTelemetry,
  SignalColor,
  Vehicle,
} from '../types/traffic';

interface TrafficSimulationProps {
  isRunning: boolean;
  onStart: () => void;
  onStop: () => void;
  onReset: () => void;
  mode: ControlMode;
  onModeChange: (mode: ControlMode) => void;
  densities: Record<Direction, DensityLevel>;
  onDensityChange: (dir: Direction, level: DensityLevel) => void;
  onTriggerEmergency: (dir: Direction) => void;
  emergencyDirection: Direction | null;
  phaseRemaining: number;
  vehicles: Vehicle[];
  roadTelemetry: Record<Direction, RoadTelemetry>;
}

const DENSITY_OPTIONS: DensityLevel[] = ['Low', 'Medium', 'High'];

function getSignalStatusWord(signal: SignalColor): string {
  if (signal === 'green') return 'GO';
  if (signal === 'yellow') return 'CLEAR';
  return 'STOP';
}

function getVehicleTransform(v: Vehicle): { x: number; y: number; angle: number } {
  switch (v.direction) {
    case 'north':
      // Moves top -> bottom along x=445
      return { x: 445, y: v.position, angle: 90 };
    case 'south':
      // Moves bottom -> top along x=555
      return { x: 555, y: 1000 - v.position, angle: -90 };
    case 'west':
      // Moves left -> right along y=555
      return { x: v.position, y: 555, angle: 0 };
    case 'east':
      // Moves right -> left along y=445
      return { x: 1000 - v.position, y: 445, angle: 180 };
  }
}

function SignalHeadSvg({
  x,
  y,
  signal,
  label,
  countdown,
}: {
  x: number;
  y: number;
  signal: SignalColor;
  label: string;
  countdown: number;
}) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x="-26"
        y="-52"
        width="52"
        height="104"
        rx="10"
        fill="#0B192C"
        stroke="#334155"
        strokeWidth="2.5"
      />
      {/* Red lamp */}
      <circle
        cx="0"
        cy="-28"
        r="10.5"
        fill={signal === 'red' ? '#EF4444' : '#3F1D24'}
        stroke={signal === 'red' ? '#FCA5A5' : 'none'}
        strokeWidth="1.5"
      />
      {/* Yellow lamp */}
      <circle
        cx="0"
        cy="0"
        r="10.5"
        fill={signal === 'yellow' ? '#FBBF24' : '#3F3215'}
        stroke={signal === 'yellow' ? '#FDE68A' : 'none'}
        strokeWidth="1.5"
      />
      {/* Green lamp */}
      <circle
        cx="0"
        cy="28"
        r="10.5"
        fill={signal === 'green' ? '#22C55E' : '#133524'}
        stroke={signal === 'green' ? '#86EFAC' : 'none'}
        strokeWidth="1.5"
      />
      {/* Non-hue-only text badge */}
      <rect
        x="-34"
        y="58"
        width="68"
        height="22"
        rx="4"
        fill="#0F172A"
        stroke="#475569"
        strokeWidth="1"
      />
      <text
        x="0"
        y="73"
        textAnchor="middle"
        fill="#F8FAFC"
        fontSize="11"
        fontWeight="700"
        fontFamily="JetBrains Mono, monospace"
      >
        {label} {signal !== 'red' ? `${Math.ceil(countdown)}s` : ''}
      </text>
    </g>
  );
}

export function TrafficSimulation({
  isRunning,
  onStart,
  onStop,
  onReset,
  mode,
  onModeChange,
  densities,
  onDensityChange,
  onTriggerEmergency,
  emergencyDirection,
  phaseRemaining,
  vehicles,
  roadTelemetry,
}: TrafficSimulationProps) {
  const [selectedEmergencyDir, setSelectedEmergencyDir] = useState<Direction>('east');

  return (
    <section
      id="simulation"
      className="border-b border-slate-200 bg-white py-16 sm:py-22 dark:border-slate-800 dark:bg-[#071120]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header + Simulation Disclaimer */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end dark:border-slate-800">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-emerald-700 dark:text-emerald-400">
              Interactive Sandbox <span aria-hidden="true">·</span> Simulated Four-Way Intersection
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 text-balance sm:text-4xl dark:text-white">
              Live Traffic Signal &amp; Queue Simulation
            </h2>
          </div>

          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            All vehicle arrivals and signal timings shown here are simulated for demonstration.
          </p>
        </div>

        {/* Two-Zone Sandbox Layout: Left Interactive Intersection Canvas, Right Control Deck */}
        <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Stage: Four-Road Intersection Canvas */}
          <div className="rounded-2xl border border-slate-200 bg-slate-100 p-4 sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-[#0B1628]">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span className="font-semibold text-slate-950 dark:text-white">
                  {mode === 'smart' ? 'AI Adaptive Controller' : 'Traditional Fixed Timer (16s)'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{isRunning ? 'Simulation Running' : 'Simulation Paused'}</span>
              </div>

              {emergencyDirection && (
                <div className="inline-flex items-center gap-1.5 rounded-md bg-red-600 px-2.5 py-1 text-xs font-semibold text-white">
                  <Siren className="h-3.5 w-3.5" aria-hidden="true" />
                  Emergency Priority: {DIRECTION_LABELS[emergencyDirection]}
                </div>
              )}
            </div>

            {/* Interactive SVG Intersection */}
            <div className="mx-auto aspect-square w-full max-w-[560px] overflow-hidden rounded-xl border border-slate-300 bg-slate-800 shadow-inner dark:border-slate-700">
              <svg
                viewBox="0 0 1000 1000"
                role="img"
                aria-label="Four-way traffic intersection simulation showing North, South, East, and West roads with moving vehicles and changing red, yellow, and green traffic lights"
                className="h-full w-full"
              >
                {/* Urban corner blocks */}
                <rect x="0" y="0" width="1000" height="1000" fill="#1E293B" />
                <rect x="0" y="0" width="385" height="385" fill="#162235" />
                <rect x="615" y="0" width="385" height="385" fill="#162235" />
                <rect x="0" y="615" width="385" height="385" fill="#162235" />
                <rect x="615" y="615" width="385" height="385" fill="#162235" />

                {/* Subtle landscaped corner quads */}
                <rect x="28" y="28" width="324" height="324" rx="18" fill="#1B302C" opacity="0.7" />
                <rect x="648" y="28" width="324" height="324" rx="18" fill="#1B302C" opacity="0.7" />
                <rect x="28" y="648" width="324" height="324" rx="18" fill="#1B302C" opacity="0.7" />
                <rect x="648" y="648" width="324" height="324" rx="18" fill="#1B302C" opacity="0.7" />

                {/* Sidewalk curbs around intersection */}
                <rect x="385" y="0" width="230" height="1000" fill="#0F172A" />
                <rect x="0" y="385" width="1000" height="230" fill="#0F172A" />

                {/* Asphalt intersection center */}
                <rect x="390" y="390" width="220" height="220" fill="#141E30" />

                {/* Road center dashed yellow dividers */}
                <line x1="500" y1="0" x2="500" y2="375" stroke="#F59E0B" strokeWidth="4" strokeDasharray="18 16" />
                <line x1="500" y1="625" x2="500" y2="1000" stroke="#F59E0B" strokeWidth="4" strokeDasharray="18 16" />
                <line x1="0" y1="500" x2="375" y2="500" stroke="#F59E0B" strokeWidth="4" strokeDasharray="18 16" />
                <line x1="625" y1="500" x2="1000" y2="500" stroke="#F59E0B" strokeWidth="4" strokeDasharray="18 16" />

                {/* White stop lines */}
                <line x1="395" y1="382" x2="495" y2="382" stroke="#F8FAFC" strokeWidth="6" />
                <line x1="505" y1="618" x2="605" y2="618" stroke="#F8FAFC" strokeWidth="6" />
                <line x1="382" y1="505" x2="382" y2="605" stroke="#F8FAFC" strokeWidth="6" />
                <line x1="618" y1="395" x2="618" y2="495" stroke="#F8FAFC" strokeWidth="6" />

                {/* Crosswalk stripes */}
                {[406, 434, 462, 514, 542, 570].map((pos) => (
                  <g key={`cw-${pos}`} fill="#CBD5E1" opacity="0.45">
                    <rect x={pos} y="392" width="14" height="20" rx="2" />
                    <rect x={pos} y="588" width="14" height="20" rx="2" />
                    <rect x="392" y={pos} width="20" height="14" rx="2" />
                    <rect x="588" y={pos} width="20" height="14" rx="2" />
                  </g>
                ))}

                {/* Road Labels */}
                <g fill="#E2E8F0" fontSize="22" fontWeight="700" fontFamily="Outfit, sans-serif">
                  <text x="500" y="42" textAnchor="middle">NORTH ROAD</text>
                  <text x="500" y="974" textAnchor="middle">SOUTH ROAD</text>
                  <text x="86" y="366" textAnchor="middle">WEST ROAD</text>
                  <text x="914" y="648" textAnchor="middle">EAST ROAD</text>
                </g>

                {/* Simulated Density Labels inside corner quads */}
                <g fontSize="15" fontWeight="600" fontFamily="JetBrains Mono, monospace">
                  <text x="190" y="180" textAnchor="middle" fill="#94A3B8">
                    NORTH: {densities.north.toUpperCase()}
                  </text>
                  <text x="810" y="180" textAnchor="middle" fill="#94A3B8">
                    EAST: {densities.east.toUpperCase()}
                  </text>
                  <text x="190" y="820" textAnchor="middle" fill="#94A3B8">
                    WEST: {densities.west.toUpperCase()}
                  </text>
                  <text x="810" y="820" textAnchor="middle" fill="#94A3B8">
                    SOUTH: {densities.south.toUpperCase()}
                  </text>
                </g>

                {/* Moving Vehicles */}
                {vehicles.map((v) => {
                  const { x, y, angle } = getVehicleTransform(v);
                  return (
                    <g
                      key={v.id}
                      transform={`translate(${x}, ${y}) rotate(${angle})`}
                    >
                      {/* Shadow */}
                      <rect x="-24" y="-14" width="48" height="28" rx="7" fill="#020617" opacity="0.45" />
                      {/* Car chassis */}
                      <rect
                        x="-22"
                        y="-13"
                        width="44"
                        height="26"
                        rx="6"
                        fill={v.isEmergency ? '#FFFFFF' : v.bodyColor}
                        stroke={v.isEmergency ? '#EF4444' : '#0F172A'}
                        strokeWidth={v.isEmergency ? '2.5' : '1.5'}
                      />
                      {/* Windshield */}
                      <rect x="4" y="-10" width="9" height="20" rx="2" fill="#0F172A" opacity="0.85" />
                      {/* Rear window */}
                      <rect x="-15" y="-9" width="6" height="18" rx="1.5" fill="#0F172A" opacity="0.7" />
                      {/* Headlights */}
                      <rect x="20" y="-10" width="3" height="5" rx="1" fill="#FEF08A" />
                      <rect x="20" y="5" width="3" height="5" rx="1" fill="#FEF08A" />
                      {/* Taillights */}
                      <rect x="-23" y="-10" width="2.5" height="5" rx="1" fill="#EF4444" />
                      <rect x="-23" y="5" width="2.5" height="5" rx="1" fill="#EF4444" />
                      {/* Emergency beacon */}
                      {v.isEmergency && (
                        <>
                          <rect x="-5" y="-5" width="6" height="10" rx="1.5" fill="#EF4444" />
                          <circle cx="-2" cy="-2" r="2.2" fill="#FFFFFF" />
                        </>
                      )}
                    </g>
                  );
                })}

                {/* Four Traffic Light Signal Heads */}
                <SignalHeadSvg
                  x={342}
                  y={312}
                  signal={roadTelemetry.north.signal}
                  label={getSignalStatusWord(roadTelemetry.north.signal)}
                  countdown={phaseRemaining}
                />
                <SignalHeadSvg
                  x={658}
                  y={672}
                  signal={roadTelemetry.south.signal}
                  label={getSignalStatusWord(roadTelemetry.south.signal)}
                  countdown={phaseRemaining}
                />
                <SignalHeadSvg
                  x={318}
                  y={672}
                  signal={roadTelemetry.west.signal}
                  label={getSignalStatusWord(roadTelemetry.west.signal)}
                  countdown={phaseRemaining}
                />
                <SignalHeadSvg
                  x={678}
                  y={312}
                  signal={roadTelemetry.east.signal}
                  label={getSignalStatusWord(roadTelemetry.east.signal)}
                  countdown={phaseRemaining}
                />
              </svg>
            </div>
          </div>

          {/* Right Control Deck */}
          <div className="space-y-6 lg:col-span-5">
            {/* Playback & Signal Mode Card */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6 dark:border-slate-800 dark:bg-[#0D1A2E]">
              <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                Simulation Controls
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Start, pause, reset, or switch between AI adaptive and traditional fixed timing.
              </p>

              {/* Start / Stop / Reset Buttons */}
              <div className="mt-4 grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={onStart}
                  disabled={isRunning}
                  className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isRunning
                      ? 'cursor-not-allowed bg-emerald-600/20 text-emerald-700 dark:text-emerald-300'
                      : 'bg-emerald-600 text-white hover:bg-emerald-500'
                  }`}
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  Start
                </button>

                <button
                  type="button"
                  onClick={onStop}
                  disabled={!isRunning}
                  className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    !isRunning
                      ? 'cursor-not-allowed border border-slate-200 bg-white text-slate-400 dark:border-slate-700 dark:bg-slate-900'
                      : 'bg-red-600 text-white hover:bg-red-500'
                  }`}
                >
                  <Square className="h-4 w-4" aria-hidden="true" />
                  Stop
                </button>

                <button
                  type="button"
                  onClick={onReset}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Reset
                </button>
              </div>

              {/* AI Optimization Toggle */}
              <div className="mt-5 border-t border-slate-200 pt-5 dark:border-slate-800">
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Signal Controller Mode
                </span>
                <div
                  role="group"
                  aria-label="Signal Controller Mode"
                  className="mt-2 grid grid-cols-2 gap-1.5 rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900"
                >
                  <button
                    type="button"
                    onClick={() => onModeChange('smart')}
                    className={`min-h-10 rounded-md px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      mode === 'smart'
                        ? 'bg-[#0B192C] text-white dark:bg-emerald-600'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    AI Adaptive Timing
                  </button>
                  <button
                    type="button"
                    onClick={() => onModeChange('fixed')}
                    className={`min-h-10 rounded-md px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      mode === 'fixed'
                        ? 'bg-[#0B192C] text-white dark:bg-amber-600'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    Fixed 16s Timer
                  </button>
                </div>
              </div>

              {/* Emergency Vehicle Preemption Control */}
              <div className="mt-5 border-t border-slate-200 pt-5 dark:border-slate-800">
                <label
                  htmlFor="emergency-road-select"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Emergency Vehicle Priority Demo
                </label>
                <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
                  <select
                    id="emergency-road-select"
                    value={selectedEmergencyDir}
                    onChange={(e) => setSelectedEmergencyDir(e.target.value as Direction)}
                    className="min-h-11 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 focus-visible:outline-2 focus-visible:outline-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {DIRECTIONS.map((d) => (
                      <option key={d} value={d}>
                        {DIRECTION_LABELS[d]}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => onTriggerEmergency(selectedEmergencyDir)}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-500 whitespace-nowrap shrink-0"
                  >
                    <Siren className="h-4 w-4" aria-hidden="true" />
                    Dispatch Ambulance
                  </button>
                </div>
              </div>
            </div>

            {/* Per-Road Simulated Traffic Density Controls */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6 dark:border-slate-800 dark:bg-[#0D1A2E]">
              <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                Simulated Traffic Density by Road
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Adjust arrival load on each approach and watch the adaptive controller rebalance green phases.
              </p>

              <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
                {DIRECTIONS.map((dir) => {
                  const road = roadTelemetry[dir];
                  return (
                    <div
                      key={dir}
                      className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-slate-900 dark:text-white">
                            {road.label}
                          </span>
                          <span
                            className={`text-xs font-mono font-semibold ${
                              road.signal === 'green'
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : road.signal === 'yellow'
                                  ? 'text-amber-700 dark:text-amber-400'
                                  : 'text-red-600 dark:text-red-400'
                            }`}
                          >
                            {getSignalStatusWord(road.signal)}
                          </span>
                        </div>
                        <p className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                          Queue: {road.queueCount} · Wait: {road.avgWaitSeconds}s
                        </p>
                      </div>

                      <div
                        role="group"
                        aria-label={`${road.label} density`}
                        className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900"
                      >
                        {DENSITY_OPTIONS.map((level) => {
                          const active = densities[dir] === level;
                          return (
                            <button
                              key={level}
                              type="button"
                              onClick={() => onDensityChange(dir, level)}
                              className={`min-h-9 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                                active
                                  ? level === 'High'
                                    ? 'bg-red-600 text-white'
                                    : level === 'Medium'
                                      ? 'bg-amber-500 text-slate-950'
                                      : 'bg-emerald-600 text-white'
                                  : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                              }`}
                            >
                              {level}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
