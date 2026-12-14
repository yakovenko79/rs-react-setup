export type Units = 'metric' | 'imperial';
export const UNITS: readonly Units[] = ['metric', 'imperial'];
export const isUnits = (value: string): value is Units => UNITS.some((unit) => unit === value);
export type { SearchState } from './weather';
