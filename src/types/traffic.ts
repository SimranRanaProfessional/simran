export type Direction = 'north' | 'south' | 'east' | 'west';
export type Axis = 'ns' | 'ew';
export type SignalColor = 'red' | 'yellow' | 'green';
export type DensityLevel = 'Low' | 'Medium' | 'High';
export type ControlMode = 'smart' | 'fixed';

export interface Vehicle {
  id: number;
  direction: Direction;
  /** Progress along the 0..1000 road coordinate space. Intersection is 410..590. */
  position: number;
  speed: number;
  isEmergency: boolean;
  bodyColor: string;
  waitTicks: number;
}

export interface RoadTelemetry {
  direction: Direction;
  label: string;
  density: DensityLevel;
  signal: SignalColor;
  queueCount: number;
  totalApproachCount: number;
  avgWaitSeconds: number;
  clearedCount: number;
}

export interface WaitHistoryPoint {
  tick: number;
  smartWaitSec: number;
  fixedWaitSec: number;
  queuedTotal: number;
}

export interface AiDecisionEntry {
  id: number;
  timeLabel: string;
  reason: string;
  action: string;
}

export const DIRECTIONS: Direction[] = ['north', 'south', 'east', 'west'];

export const DIRECTION_LABELS: Record<Direction, string> = {
  north: 'North Road',
  south: 'South Road',
  east: 'East Road',
  west: 'West Road',
};

export const ILLUSTRATIVE_PROBLEMS = [
  {
    number: '01',
    title: 'Long Waiting Times at Signals',
    metric: '38–52 sec',
    metricLabel: 'Illustrative peak cycle delay',
    description:
      'Fixed-timer traffic lights hold drivers on pre-programmed countdowns regardless of how many vehicles are actually waiting at the stop line.',
  },
  {
    number: '02',
    title: 'Heavy Urban Traffic Congestion',
    metric: 'Up to 32%',
    metricLabel: 'Illustrative intersection bottleneck share',
    description:
      'When a busy corridor receives the same green window as a quiet side street, queues spill back across blocks and gridlock nearby junctions.',
  },
  {
    number: '03',
    title: 'Unnecessary Waiting on Empty Roads',
    metric: '~40% idle',
    metricLabel: 'Illustrative wasted green phase time',
    description:
      'Traditional signals frequently grant full green phases to completely empty lanes while cross-traffic sits idle at red lights.',
  },
  {
    number: '04',
    title: 'Poor Signal Synchronization',
    metric: 'Stop-and-go',
    metricLabel: 'Illustrative uncoordinated corridor effect',
    description:
      'Isolated intersection controllers release platoons of cars only for them to hit red lights two hundred meters ahead.',
  },
  {
    number: '05',
    title: 'Excess Fuel Burn & Air Pollution',
    metric: '+18–25%',
    metricLabel: 'Illustrative idling fuel overhead',
    description:
      'Repeated braking, prolonged idling, and acceleration waves spike urban fuel consumption and concentrate exhaust emissions near crosswalks.',
  },
  {
    number: '06',
    title: 'Emergency Vehicles Stuck in Queues',
    metric: 'Critical delay',
    metricLabel: 'Illustrative response-time risk',
    description:
      'Without automated preemption, ambulances and fire trucks become trapped behind red-light queues where multi-lane traffic cannot safely part.',
  },
];

export const COMPARISON_ROWS = [
  {
    criterion: 'Signal Timing Logic',
    traditional: 'Fixed preset countdown (e.g., 25s per phase)',
    smart: 'Adaptive timing scaled to live simulated vehicle queues',
  },
  {
    criterion: 'Empty Lane Handling',
    traditional: 'Completes full green cycle even with zero cars',
    smart: 'Detects empty approach and switches phase early',
  },
  {
    criterion: 'Emergency Priority',
    traditional: 'No preemption; emergency vehicles wait in queue',
    smart: 'Instant corridor clearance with safe yellow transition',
  },
  {
    criterion: 'Multi-Junction Sync',
    traditional: 'Isolated timers causing frequent stop-and-go',
    smart: 'Coordinated green-wave offsets across neighboring nodes',
  },
  {
    criterion: 'Idling & Emissions',
    traditional: 'High idling duration during off-peak or uneven flow',
    smart: 'Lower queue dwell time and smoother platoon flow',
  },
];
