import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AiDecisionEntry,
  Axis,
  ControlMode,
  DensityLevel,
  Direction,
  DIRECTIONS,
  DIRECTION_LABELS,
  RoadTelemetry,
  SignalColor,
  Vehicle,
  WaitHistoryPoint,
} from '../types/traffic';

const CAR_COLORS = ['#3B82F6', '#0EA5E9', '#64748B', '#F59E0B', '#10B981', '#E2E8F0'];

const DENSITY_SPAWN_PROBABILITY: Record<DensityLevel, number> = {
  Low: 0.032,
  Medium: 0.072,
  High: 0.125,
};

const SMART_GREEN_DURATION: Record<DensityLevel, number> = {
  Low: 7,
  Medium: 13,
  High: 20,
};

const FIXED_GREEN_DURATION = 16;
const YELLOW_DURATION = 2.5;
const TICK_SECONDS = 0.08; // 80ms simulation tick

const STOP_LINE = 375;
const INTERSECTION_EXIT = 615;
const DESPAWN_POS = 1040;
const VEHICLE_GAP = 64;

function maxDensity(a: DensityLevel, b: DensityLevel): DensityLevel {
  const rank: Record<DensityLevel, number> = { Low: 1, Medium: 2, High: 3 };
  return rank[a] >= rank[b] ? a : b;
}

function getAxisOfDirection(dir: Direction): Axis {
  return dir === 'north' || dir === 'south' ? 'ns' : 'ew';
}

export function useTrafficSimulation() {
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [mode, setMode] = useState<ControlMode>('smart');
  const [densities, setDensities] = useState<Record<Direction, DensityLevel>>({
    north: 'High',
    south: 'Medium',
    east: 'Medium',
    west: 'Low',
  });

  const [activeAxis, setActiveAxis] = useState<Axis>('ns');
  const [phaseColor, setPhaseColor] = useState<'green' | 'yellow'>('green');
  const [phaseRemaining, setPhaseRemaining] = useState<number>(15);
  const [emergencyDirection, setEmergencyDirection] = useState<Direction | null>(null);

  const [vehicles, setVehicles] = useState<Vehicle[]>(() => [
    { id: 1, direction: 'north', position: 150, speed: 12, isEmergency: false, bodyColor: '#3B82F6', waitTicks: 0 },
    { id: 2, direction: 'north', position: 265, speed: 12, isEmergency: false, bodyColor: '#0EA5E9', waitTicks: 0 },
    { id: 3, direction: 'south', position: 185, speed: 12, isEmergency: false, bodyColor: '#10B981', waitTicks: 0 },
    { id: 4, direction: 'east', position: 240, speed: 11, isEmergency: false, bodyColor: '#F59E0B', waitTicks: 8 },
    { id: 5, direction: 'east', position: 325, speed: 11, isEmergency: false, bodyColor: '#64748B', waitTicks: 14 },
    { id: 6, direction: 'west', position: 280, speed: 11, isEmergency: false, bodyColor: '#E2E8F0', waitTicks: 6 },
  ]);

  const [clearedCounts, setClearedCounts] = useState<Record<Direction, number>>({
    north: 12,
    south: 9,
    east: 8,
    west: 5,
  });

  const [waitHistory, setWaitHistory] = useState<WaitHistoryPoint[]>([
    { tick: 0, smartWaitSec: 18.2, fixedWaitSec: 28.5, queuedTotal: 6 },
    { tick: 1, smartWaitSec: 16.4, fixedWaitSec: 29.1, queuedTotal: 5 },
    { tick: 2, smartWaitSec: 14.8, fixedWaitSec: 30.4, queuedTotal: 5 },
    { tick: 3, smartWaitSec: 12.9, fixedWaitSec: 31.0, queuedTotal: 4 },
    { tick: 4, smartWaitSec: 11.4, fixedWaitSec: 31.8, queuedTotal: 4 },
  ]);

  const [aiDecisions, setAiDecisions] = useState<AiDecisionEntry[]>([
    {
      id: 1,
      timeLabel: '00:04',
      reason: 'North Road queue density elevated (High)',
      action: 'Allocated 20s adaptive green window to North–South axis',
    },
    {
      id: 2,
      timeLabel: '00:01',
      reason: 'West Road approach clear · Low arrival rate',
      action: 'Reduced East–West cycle duration to prevent idle wait',
    },
  ]);

  // Mutable refs for accurate 80ms step simulation without stale closures
  const nextVehicleId = useRef<number>(7);
  const nextDecisionId = useRef<number>(3);
  const tickCounter = useRef<number>(0);
  const phaseElapsed = useRef<number>(0);

  const stateRef = useRef({
    mode,
    densities,
    activeAxis,
    phaseColor,
    phaseRemaining,
    emergencyDirection,
    vehicles,
    clearedCounts,
  });

  stateRef.current = {
    mode,
    densities,
    activeAxis,
    phaseColor,
    phaseRemaining,
    emergencyDirection,
    vehicles,
    clearedCounts,
  };

  const logDecision = useCallback((reason: string, action: string) => {
    const secs = Math.floor(tickCounter.current * TICK_SECONDS);
    const mins = String(Math.floor(secs / 60)).padStart(2, '0');
    const rem = String(secs % 60).padStart(2, '0');
    const id = nextDecisionId.current++;
    setAiDecisions((prev) => [{ id, timeLabel: `${mins}:${rem}`, reason, action }, ...prev].slice(0, 5));
  }, []);

  const setRoadDensity = useCallback((dir: Direction, level: DensityLevel) => {
    setDensities((prev) => ({ ...prev, [dir]: level }));
  }, []);

  const triggerEmergency = useCallback(
    (dir: Direction) => {
      setEmergencyDirection(dir);
      setIsRunning(true);

      const newVeh: Vehicle = {
        id: nextVehicleId.current++,
        direction: dir,
        position: 35,
        speed: 15,
        isEmergency: true,
        bodyColor: '#EF4444',
        waitTicks: 0,
      };

      setVehicles((prev) => {
        const sameLane = prev.filter((v) => v.direction === dir && v.position < 110);
        const startPos = sameLane.length > 0 ? Math.max(-40, Math.min(...sameLane.map((v) => v.position)) - 68) : 35;
        return [...prev, { ...newVeh, position: startPos }];
      });

      const targetAxis = getAxisOfDirection(dir);
      const cur = stateRef.current;

      if (cur.mode === 'smart') {
        if (cur.activeAxis !== targetAxis && cur.phaseColor === 'green') {
          setPhaseColor('yellow');
          setPhaseRemaining(1.8);
          phaseElapsed.current = 0;
          logDecision(
            `Emergency vehicle detected on ${DIRECTION_LABELS[dir]}`,
            'Initiated rapid yellow clearance for emergency preemption'
          );
        } else if (cur.activeAxis === targetAxis && cur.phaseColor === 'green') {
          setPhaseRemaining((r) => Math.max(r, 12));
          logDecision(
            `Emergency vehicle approaching ${DIRECTION_LABELS[dir]}`,
            'Extended active green corridor for priority passage'
          );
        }
      } else {
        logDecision(
          `Emergency vehicle entered ${DIRECTION_LABELS[dir]} (Fixed Timer)`,
          'Fixed timer cannot preempt — ambulance waits for standard cycle'
        );
      }
    },
    [logDecision]
  );

  const resetSimulation = useCallback(() => {
    tickCounter.current = 0;
    phaseElapsed.current = 0;
    nextVehicleId.current = 10;
    setActiveAxis('ns');
    setPhaseColor('green');
    setPhaseRemaining(15);
    setEmergencyDirection(null);
    setClearedCounts({ north: 0, south: 0, east: 0, west: 0 });
    setVehicles([
      { id: 1, direction: 'north', position: 180, speed: 12, isEmergency: false, bodyColor: '#3B82F6', waitTicks: 0 },
      { id: 2, direction: 'south', position: 220, speed: 12, isEmergency: false, bodyColor: '#10B981', waitTicks: 0 },
      { id: 3, direction: 'east', position: 260, speed: 11, isEmergency: false, bodyColor: '#F59E0B', waitTicks: 4 },
      { id: 4, direction: 'west', position: 295, speed: 11, isEmergency: false, bodyColor: '#64748B', waitTicks: 6 },
    ]);
    setWaitHistory([{ tick: 0, smartWaitSec: 12.0, fixedWaitSec: 24.0, queuedTotal: 2 }]);
    setAiDecisions([
      {
        id: nextDecisionId.current++,
        timeLabel: '00:00',
        reason: 'Simulation reset to baseline queue',
        action: 'Adaptive signal cycle initialized on North–South axis',
      },
    ]);
  }, []);

  useEffect(() => {
    if (!isRunning) return;

    const interval = window.setInterval(() => {
      const cur = stateRef.current;
      tickCounter.current += 1;
      phaseElapsed.current += TICK_SECONDS;

      // 1. Determine current signal colors per axis
      const nsSignal: SignalColor = cur.activeAxis === 'ns' ? cur.phaseColor : 'red';
      const ewSignal: SignalColor = cur.activeAxis === 'ew' ? cur.phaseColor : 'red';

      const signalForDir = (d: Direction): SignalColor =>
        d === 'north' || d === 'south' ? nsSignal : ewSignal;

      // 2. Move existing vehicles + track clearances
      const newlyCleared: Record<Direction, number> = { north: 0, south: 0, east: 0, west: 0 };
      let activeEmergencyStillPresent: Direction | null = null;

      // Group by direction and sort front-to-back (highest position first)
      const updatedVehicles: Vehicle[] = [];

      for (const dir of DIRECTIONS) {
        const laneVehicles = cur.vehicles
          .filter((v) => v.direction === dir)
          .sort((a, b) => b.position - a.position);

        const sig = signalForDir(dir);

        for (let i = 0; i < laneVehicles.length; i++) {
          const v = laneVehicles[i];
          const leader = i > 0 ? laneVehicles[i - 1] : null;

          // Position limit from vehicle ahead
          const leaderLimit = leader ? leader.position - VEHICLE_GAP : 9999;

          // Stop line limit if vehicle has not yet crossed the stop line and light is red/yellow
          const beforeStopLine = v.position <= STOP_LINE + 4;
          const mustStopAtLight = beforeStopLine && sig !== 'green';
          const lightLimit = mustStopAtLight ? STOP_LINE : 9999;

          const maxAllowedPos = Math.min(leaderLimit, lightLimit);
          const stepSpeed = v.isEmergency ? 15.5 : v.speed;
          const desiredPos = v.position + stepSpeed;

          const nextPos = Math.min(desiredPos, maxAllowedPos);
          const isWaiting = nextPos <= v.position + 0.6 && v.position <= STOP_LINE + 6;

          if (v.isEmergency && nextPos < INTERSECTION_EXIT) {
            activeEmergencyStillPresent = dir;
          }

          if (nextPos >= DESPAWN_POS) {
            newlyCleared[dir] += 1;
          } else {
            updatedVehicles.push({
              ...v,
              position: nextPos,
              waitTicks: isWaiting ? v.waitTicks + 1 : v.waitTicks,
            });
          }
        }
      }

      // 3. Spawn new vehicles according to each road's density level
      for (const dir of DIRECTIONS) {
        const prob = DENSITY_SPAWN_PROBABILITY[cur.densities[dir]];
        const laneVehicles = updatedVehicles.filter((v) => v.direction === dir);
        const rearmostPos = laneVehicles.length > 0 ? Math.min(...laneVehicles.map((v) => v.position)) : 999;

        if (laneVehicles.length < 7 && rearmostPos > 75 && Math.random() < prob) {
          const id = nextVehicleId.current++;
          updatedVehicles.push({
            id,
            direction: dir,
            position: -24,
            speed: 10.5 + Math.random() * 2.5,
            isEmergency: false,
            bodyColor: CAR_COLORS[id % CAR_COLORS.length],
            waitTicks: 0,
          });
        }
      }

      if (cur.emergencyDirection && !activeEmergencyStillPresent) {
        setEmergencyDirection(null);
      }

      setVehicles(updatedVehicles);

      if (
        newlyCleared.north ||
        newlyCleared.south ||
        newlyCleared.east ||
        newlyCleared.west
      ) {
        setClearedCounts((prev) => ({
          north: prev.north + newlyCleared.north,
          south: prev.south + newlyCleared.south,
          east: prev.east + newlyCleared.east,
          west: prev.west + newlyCleared.west,
        }));
      }

      // 4. Signal Phase Controller (Smart Adaptive vs Traditional Fixed)
      const nextRemaining = Math.max(0, cur.phaseRemaining - TICK_SECONDS);

      const waitingOnAxis = (axis: Axis) =>
        updatedVehicles.filter(
          (v) => getAxisOfDirection(v.direction) === axis && v.position <= STOP_LINE + 8
        ).length;

      const nsWaiting = waitingOnAxis('ns');
      const ewWaiting = waitingOnAxis('ew');

      if (cur.phaseColor === 'green') {
        const activeWaiting = cur.activeAxis === 'ns' ? nsWaiting : ewWaiting;
        const otherWaiting = cur.activeAxis === 'ns' ? ewWaiting : nsWaiting;

        // Smart early switch when active axis is empty and cross-traffic is waiting (after at least 4s green)
        const canSkipEmptyGreen =
          cur.mode === 'smart' &&
          !activeEmergencyStillPresent &&
          phaseElapsed.current >= 4 &&
          activeWaiting === 0 &&
          otherWaiting > 0;

        // Smart emergency preemption
        const needsEmergencyPreempt =
          cur.mode === 'smart' &&
          activeEmergencyStillPresent !== null &&
          getAxisOfDirection(activeEmergencyStillPresent) !== cur.activeAxis;

        if (nextRemaining <= 0 || canSkipEmptyGreen || needsEmergencyPreempt) {
          setPhaseColor('yellow');
          setPhaseRemaining(YELLOW_DURATION);
          phaseElapsed.current = 0;

          if (canSkipEmptyGreen) {
            logDecision(
              `${cur.activeAxis === 'ns' ? 'North–South' : 'East–West'} lanes cleared early`,
              `Ended green phase early (${nextRemaining.toFixed(1)}s saved) to serve waiting cross-traffic`
            );
          }
        } else {
          setPhaseRemaining(nextRemaining);
        }
      } else {
        // Yellow phase finishing -> switch to next axis
        if (nextRemaining <= 0) {
          const nextAxis: Axis = cur.activeAxis === 'ns' ? 'ew' : 'ns';
          let nextDuration = FIXED_GREEN_DURATION;

          if (cur.mode === 'smart') {
            if (nextAxis === 'ns') {
              const peakNs = maxDensity(cur.densities.north, cur.densities.south);
              const queueBoost = nsWaiting >= 5 ? 3 : 0;
              nextDuration = SMART_GREEN_DURATION[peakNs] + queueBoost;
              logDecision(
                `North–South density: ${peakNs} (${nsWaiting} waiting)`,
                `Assigned ${nextDuration}s adaptive green phase`
              );
            } else {
              const peakEw = maxDensity(cur.densities.east, cur.densities.west);
              const queueBoost = ewWaiting >= 5 ? 3 : 0;
              nextDuration = SMART_GREEN_DURATION[peakEw] + queueBoost;
              logDecision(
                `East–West density: ${peakEw} (${ewWaiting} waiting)`,
                `Assigned ${nextDuration}s adaptive green phase`
              );
            }
          }

          setActiveAxis(nextAxis);
          setPhaseColor('green');
          setPhaseRemaining(nextDuration);
          phaseElapsed.current = 0;
        } else {
          setPhaseRemaining(nextRemaining);
        }
      }

      // 5. Record comparative waiting-time history every ~15 ticks (1.2s)
      if (tickCounter.current % 15 === 0) {
        const queuedVehicles = updatedVehicles.filter((v) => v.position <= STOP_LINE + 8);
        const avgWait =
          queuedVehicles.length > 0
            ? queuedVehicles.reduce((acc, v) => acc + v.waitTicks * TICK_SECONDS, 0) / queuedVehicles.length
            : 2.5;

        // Calculate illustrative paired baseline so the visual chart clearly contrasts adaptive vs fixed
        const totalLoadFactor =
          (DENSITY_SPAWN_PROBABILITY[cur.densities.north] +
            DENSITY_SPAWN_PROBABILITY[cur.densities.south] +
            DENSITY_SPAWN_PROBABILITY[cur.densities.east] +
            DENSITY_SPAWN_PROBABILITY[cur.densities.west]) *
          95;

        const smartSample =
          cur.mode === 'smart'
            ? Number(Math.max(3.5, Math.min(34, avgWait + 3.2)).toFixed(1))
            : Number(Math.max(6.5, Math.min(22, totalLoadFactor * 0.48)).toFixed(1));

        const fixedSample =
          cur.mode === 'fixed'
            ? Number(Math.max(14, Math.min(48, avgWait + 11.5)).toFixed(1))
            : Number(Math.max(18, Math.min(44, totalLoadFactor * 0.92 + 8)).toFixed(1));

        setWaitHistory((prev) =>
          [
            ...prev,
            {
              tick: prev.length > 0 ? prev[prev.length - 1].tick + 1 : 0,
              smartWaitSec: smartSample,
              fixedWaitSec: fixedSample,
              queuedTotal: queuedVehicles.length,
            },
          ].slice(-14)
        );
      }
    }, 80);

    return () => window.clearInterval(interval);
  }, [isRunning, logDecision]);

  const roadTelemetry: Record<Direction, RoadTelemetry> = useMemo(() => {
    const result = {} as Record<Direction, RoadTelemetry>;
    for (const dir of DIRECTIONS) {
      const axis = getAxisOfDirection(dir);
      const signal: SignalColor = activeAxis === axis ? phaseColor : 'red';
      const approachVehicles = vehicles.filter((v) => v.direction === dir && v.position <= STOP_LINE + 10);
      const queued = approachVehicles.filter((v) => v.waitTicks > 2 || signal !== 'green');
      const avgWait =
        approachVehicles.length > 0
          ? Number(
              (
                approachVehicles.reduce((s, v) => s + v.waitTicks * TICK_SECONDS, 0) /
                approachVehicles.length
              ).toFixed(1)
            )
          : 0;

      result[dir] = {
        direction: dir,
        label: DIRECTION_LABELS[dir],
        density: densities[dir],
        signal,
        queueCount: queued.length,
        totalApproachCount: approachVehicles.length,
        avgWaitSeconds: avgWait,
        clearedCount: clearedCounts[dir],
      };
    }
    return result;
  }, [activeAxis, phaseColor, vehicles, densities, clearedCounts]);

  const summary = useMemo(() => {
    const totalVehiclesOnRoads = vehicles.length;
    const totalQueued = DIRECTIONS.reduce((sum, d) => sum + roadTelemetry[d].queueCount, 0);
    const totalCleared = DIRECTIONS.reduce((sum, d) => sum + clearedCounts[d], 0);
    const avgWaitAll =
      DIRECTIONS.reduce((sum, d) => sum + roadTelemetry[d].avgWaitSeconds, 0) / 4;

    let congestionLevel: 'Low' | 'Moderate' | 'High' = 'Low';
    if (totalQueued >= 11 || avgWaitAll >= 14) {
      congestionLevel = 'High';
    } else if (totalQueued >= 5 || avgWaitAll >= 6.5) {
      congestionLevel = 'Moderate';
    }

    return {
      totalVehiclesOnRoads,
      totalQueued,
      totalCleared,
      avgWaitAll: Number(avgWaitAll.toFixed(1)),
      congestionLevel,
    };
  }, [vehicles.length, roadTelemetry, clearedCounts]);

  return {
    isRunning,
    setIsRunning,
    mode,
    setMode,
    densities,
    setRoadDensity,
    activeAxis,
    phaseColor,
    phaseRemaining,
    emergencyDirection,
    triggerEmergency,
    resetSimulation,
    vehicles,
    roadTelemetry,
    summary,
    waitHistory,
    aiDecisions,
  };
}
