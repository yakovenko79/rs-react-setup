export type Units = 'metric' | 'imperial';
export const UNITS: readonly Units[] = ['metric', 'imperial'];
export const isUnits = (value: unknown): value is Units => UNITS.some((unit) => unit === value);
export type { SavedLocation, SearchState, WeatherResult } from './weather';
