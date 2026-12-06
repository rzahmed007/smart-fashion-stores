import type { OrderStatus } from '@/types';

export interface TrackingTimelineStage {
  stage: Exclude<OrderStatus, 'Cancelled'>;
  label: string;
  description: string;
  completed: boolean;
  current: boolean;
}

const ORDERED_TRACKING_STAGES: {
  stage: Exclude<OrderStatus, 'Cancelled'>;
  label: string;
  description: string;
}[] = [
  {
    stage: 'Order Placed',
    label: 'Order Placed',
    description: 'Order received and logged.',
  },
  {
    stage: 'Confirmed',
    label: 'Order Confirmed',
    description: 'Order details verified for dispatch.',
  },
  {
    stage: 'Processing',
    label: 'Processing',
    description: 'Quality inspection and packaging.',
  },
  {
    stage: 'Shipped',
    label: 'Shipped',
    description: 'Handed over to courier partner.',
  },
  {
    stage: 'Out for Delivery',
    label: 'Out for Delivery',
    description: 'With local delivery executive.',
  },
  {
    stage: 'Delivered',
    label: 'Delivered',
    description: 'Successfully delivered to destination.',
  },
];

export function buildOrderTimeline(status: OrderStatus): TrackingTimelineStage[] {
  if (status === 'Cancelled') {
    return ORDERED_TRACKING_STAGES.map((s, idx) => ({
      ...s,
      completed: idx === 0,
      current: false,
    }));
  }

  const currentIdx = ORDERED_TRACKING_STAGES.findIndex((s) => s.stage === status);
  const resolvedIdx = currentIdx === -1 ? 1 : currentIdx;

  return ORDERED_TRACKING_STAGES.map((s, idx) => ({
    ...s,
    completed: idx <= resolvedIdx,
    current: idx === resolvedIdx,
  }));
}
