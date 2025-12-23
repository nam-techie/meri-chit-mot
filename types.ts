export type GestureType = 'OPEN' | 'CLOSED' | 'TWO_FINGERS' | 'IDLE';

export interface HandTrackerProps {
  onGestureChange: (gesture: GestureType) => void;
}

export interface ParticleSystemProps {
  gesture: GestureType;
}