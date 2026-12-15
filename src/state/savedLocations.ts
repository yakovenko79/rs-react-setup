import { isUnits } from '../types';
import type {
  CurrentWeatherData,
  GeoLocation,
  SavedLocation,
  WeatherResult,
} from '../types/weather';

export type SavedLocationAction =
  | { type: 'add'; payload: SavedLocation }
  | { type: 'remove'; payload: { id: string } }
  | { type: 'refetchStarted'; payload: { id: string } }
  | { type: 'refetchSucceeded'; payload: { id: string; weather: CurrentWeatherData } }
  | { type: 'refetchFailed'; payload: { id: string; error: string } };

const assertNever = (value: never): never => {
  throw new Error(`Unhandled action: ${JSON.stringify(value)}`);
};

const updateLocationById = (
  state: SavedLocation[],
  id: string,
  updater: (item: SavedLocation) => SavedLocation,
): SavedLocation[] => {
  const index = state.findIndex((item) => item.id === id);
  if (index === -1) {
    return state;
  }

  return state.map((item) => (item.id === id ? updater(item) : item));
};

export const hasSavedLocation = (locations: SavedLocation[], target: GeoLocation): boolean =>
  locations.some(
    (item) => item.latitude === target.latitude && item.longitude === target.longitude,
  );

export const createSavedLocation = (result: WeatherResult, id: string): SavedLocation => ({
  id,
  name: result.name,
  latitude: result.latitude,
  longitude: result.longitude,
  units: result.units,
  weather: {
    tempC: result.tempC,
    code: result.code,
    fetchedAt: result.fetchedAt,
  },
  status: 'success',
});

export const savedLocationsReducer = (
  state: SavedLocation[],
  action: SavedLocationAction,
): SavedLocation[] => {
  switch (action.type) {
    case 'add':
      return [...state, action.payload];

    case 'remove': {
      if (!state.some((item) => item.id === action.payload.id)) {
        return state;
      }
      return state.filter((item) => item.id !== action.payload.id);
    }

    case 'refetchStarted':
      return updateLocationById(state, action.payload.id, (item) => ({
        ...item,
        status: 'loading',
        error: undefined,
      }));

    case 'refetchSucceeded':
      return updateLocationById(state, action.payload.id, (item) => ({
        ...item,
        status: 'success',
        weather: action.payload.weather,
        error: undefined,
      }));

    case 'refetchFailed':
      return updateLocationById(state, action.payload.id, (item) => ({
        ...item,
        status: 'error',
        error: action.payload.error,
      }));

    default:
      return assertNever(action);
  }
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const parseWeather = (value: unknown): CurrentWeatherData | undefined => {
  if (!isRecord(value)) {
    return undefined;
  }
  if (
    typeof value.tempC === 'number' &&
    typeof value.code === 'number' &&
    typeof value.fetchedAt === 'number'
  ) {
    return { tempC: value.tempC, code: value.code, fetchedAt: value.fetchedAt };
  }
  return undefined;
};

const parseSavedLocationItem = (value: unknown): SavedLocation | null => {
  if (!isRecord(value)) {
    return null;
  }
  if (
    typeof value.id !== 'string' ||
    typeof value.name !== 'string' ||
    typeof value.latitude !== 'number' ||
    typeof value.longitude !== 'number' ||
    !isUnits(value.units)
  ) {
    return null;
  }

  const weather = parseWeather(value.weather);
  return {
    id: value.id,
    name: value.name,
    latitude: value.latitude,
    longitude: value.longitude,
    units: value.units,
    weather,
    status: weather ? 'success' : 'idle',
  };
};

export const parseSavedLocations = (raw: unknown): SavedLocation[] => {
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw
    .map((item) => parseSavedLocationItem(item))
    .filter((item): item is SavedLocation => item !== null);
};
