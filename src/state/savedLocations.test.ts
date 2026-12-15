import {
  createSavedLocation,
  hasSavedLocation,
  parseSavedLocations,
  savedLocationsReducer,
} from './savedLocations';
import type { SavedLocation, WeatherResult } from '../types';

const makeLocation = (overrides: Partial<SavedLocation> = {}): SavedLocation => ({
  id: 'loc-1',
  name: 'London',
  latitude: 51.5,
  longitude: -0.13,
  units: 'metric',
  weather: { tempC: 8, code: 1, fetchedAt: 1000 },
  status: 'success',
  ...overrides,
});

describe('savedLocationsReducer — add & remove', () => {
  it('adds a new location immutably to the end of the list', () => {
    const first = makeLocation({ id: 'loc-1', name: 'London' });
    const second = makeLocation({ id: 'loc-2', name: 'Paris' });
    const state = [first];

    const next = savedLocationsReducer(state, { type: 'add', payload: second });

    expect(next).toEqual([first, second]);
    expect(next).not.toBe(state);
    expect(state).toHaveLength(1);
  });

  it('removes a location by id and returns same reference for unknown id', () => {
    const first = makeLocation({ id: 'loc-1' });
    const second = makeLocation({ id: 'loc-2', name: 'Paris' });
    const state = [first, second];

    const next = savedLocationsReducer(state, { type: 'remove', payload: { id: 'loc-1' } });
    expect(next).toEqual([second]);
    expect(next).not.toBe(state);

    expect(savedLocationsReducer(state, { type: 'remove', payload: { id: 'nope' } })).toBe(state);
  });
});

describe('savedLocationsReducer — refetch', () => {
  it('sets status to loading and clears previous error on refetchStarted', () => {
    const first = makeLocation({ id: 'loc-1', status: 'error', error: 'Previous error' });
    const second = makeLocation({ id: 'loc-2', name: 'Berlin' });
    const state = [first, second];

    const next = savedLocationsReducer(state, { type: 'refetchStarted', payload: { id: 'loc-1' } });

    expect(next[0]).toEqual({ ...first, status: 'loading', error: undefined });
    expect(next[1]).toBe(state[1]);
  });

  it('updates weather and clears error on refetchSucceeded', () => {
    const state = [makeLocation({ id: 'loc-1', status: 'loading', error: 'Old error' })];
    const freshWeather = { tempC: 15, code: 0, fetchedAt: 2000 };

    const next = savedLocationsReducer(state, {
      type: 'refetchSucceeded',
      payload: { id: 'loc-1', weather: freshWeather },
    });

    expect(next[0]).toEqual({
      ...state[0],
      status: 'success',
      weather: freshWeather,
      error: undefined,
    });
  });
});

describe('savedLocationsReducer — refetch failure & unknown id', () => {
  it('sets error and keeps cached weather on refetchFailed, and ignores unknown ids', () => {
    const cachedWeather = { tempC: 8, code: 1, fetchedAt: 1000 };
    const state = [makeLocation({ id: 'loc-1', status: 'loading', weather: cachedWeather })];

    const next = savedLocationsReducer(state, {
      type: 'refetchFailed',
      payload: { id: 'loc-1', error: 'Network error' },
    });

    expect(next[0]).toEqual({
      ...state[0],
      status: 'error',
      error: 'Network error',
      weather: cachedWeather,
    });
    expect(savedLocationsReducer(state, { type: 'refetchStarted', payload: { id: 'nope' } })).toBe(
      state,
    );
    expect(
      savedLocationsReducer(state, { type: 'refetchFailed', payload: { id: 'nope', error: 'E' } }),
    ).toBe(state);
  });
});

describe('savedLocations helpers — create & duplicate check', () => {
  it('creates a SavedLocation with success status from a WeatherResult', () => {
    const result: WeatherResult = {
      name: 'Tokyo',
      latitude: 35.68,
      longitude: 139.69,
      units: 'imperial',
      tempC: 20,
      code: 2,
      fetchedAt: 5000,
    };

    expect(createSavedLocation(result, 'uuid-123')).toEqual({
      id: 'uuid-123',
      name: 'Tokyo',
      latitude: 35.68,
      longitude: 139.69,
      units: 'imperial',
      weather: { tempC: 20, code: 2, fetchedAt: 5000 },
      status: 'success',
    });
  });

  it('checks duplicates by coordinates in hasSavedLocation', () => {
    const list = [makeLocation({ name: 'London', latitude: 51.5, longitude: -0.13 })];

    expect(hasSavedLocation(list, { name: 'London, UK', latitude: 51.5, longitude: -0.13 })).toBe(
      true,
    );
    expect(hasSavedLocation(list, { name: 'London, CA', latitude: 42.98, longitude: -81.23 })).toBe(
      false,
    );
  });
});

describe('savedLocations helpers — parseSavedLocations', () => {
  it('normalizes valid storage entries and clears stale loading/error states', () => {
    const raw: unknown = [
      {
        id: '1',
        name: 'Rome',
        latitude: 41.9,
        longitude: 12.5,
        units: 'metric',
        weather: { tempC: 22, code: 0, fetchedAt: 3000 },
        status: 'loading',
        error: 'Stale error',
      },
      {
        id: '2',
        name: 'Oslo',
        latitude: 59.91,
        longitude: 10.75,
        units: 'imperial',
        status: 'error',
      },
    ];

    expect(parseSavedLocations(raw)).toEqual([
      {
        id: '1',
        name: 'Rome',
        latitude: 41.9,
        longitude: 12.5,
        units: 'metric',
        weather: { tempC: 22, code: 0, fetchedAt: 3000 },
        status: 'success',
      },
      {
        id: '2',
        name: 'Oslo',
        latitude: 59.91,
        longitude: 10.75,
        units: 'imperial',
        weather: undefined,
        status: 'idle',
      },
    ]);
  });
});

describe('parseSavedLocations — malformed input', () => {
  it('filters out malformed entries and handles non-array inputs', () => {
    expect(parseSavedLocations(null)).toEqual([]);
    expect(parseSavedLocations('invalid')).toEqual([]);

    const raw: unknown = [
      null,
      { id: 123, name: 'Bad id', latitude: 10, longitude: 20, units: 'metric' },
      { id: '1', name: 'Bad units', latitude: 10, longitude: 20, units: 'kelvin' },
      {
        id: '2',
        name: 'Bad weather',
        latitude: 10,
        longitude: 20,
        units: 'metric',
        weather: { tempC: 'x' },
      },
    ];

    expect(parseSavedLocations(raw)).toEqual([
      {
        id: '2',
        name: 'Bad weather',
        latitude: 10,
        longitude: 20,
        units: 'metric',
        weather: undefined,
        status: 'idle',
      },
    ]);
  });
});
