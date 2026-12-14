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
