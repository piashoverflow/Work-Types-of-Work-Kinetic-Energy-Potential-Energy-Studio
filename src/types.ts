export type Lang = 'bn' | 'en';

export type LabModule = 'work' | 'kinetic' | 'potential';

export type WorkScenario = 'free' | 'load_head' | 'circular' | 'lifting' | 'friction';

export type PotentialMode = 'gravitational' | 'elastic';

export type DatumMode = 'ground' | 'table';

export const GRAVITY = 9.8; // m/s^2
export const PLANK_THICKNESS_M = 0.05; // 5 cm per plank
export const PLANK_RESIST_FORCE_N = 4000; // N -> 200 J per plank (exact 1 plank at m=1 kg, v=20 m/s)
export const PLANK_ENERGY_J = PLANK_RESIST_FORCE_N * PLANK_THICKNESS_M; // 200 J
export const TABLE_HEIGHT_M = 5; // m
