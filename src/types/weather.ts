import type { Units } from './index';

export type Status = 'idle' | 'loading' | 'success' | 'error';

// --- Raw-типы ответов API (для валидации unknown) ---

export interface RawGeoItem {
  name: string;
  latitude: number;
  longitude: number;
}

export interface RawGeocodingResponse {
  results?: RawGeoItem[];
}

export interface RawForecastResponse {
  current: {
    temperature_2m: number;
    weather_code: number;
  };
}

// --- Доменные типы приложения ---

export interface GeoLocation {
  name: string;
  latitude: number;
  longitude: number;
}

export interface CurrentWeatherData {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export interface WeatherResult extends GeoLocation, CurrentWeatherData {
  units: Units;
}

export interface SavedLocation extends GeoLocation {
  id: string;
  units: Units;
  weather?: CurrentWeatherData;
  status: Status;
  error?: string;
}

export const getWeatherErrorMessage = (reason: Exclude<FetchErrorReason, 'aborted'>): string => {
  switch (reason) {
    case 'not-found':
      return 'City not found';
    case 'network':
      return 'Network error. Please try again';
    case 'invalid-response':
      return 'Unexpected response from the weather service';
  }
};

// --- Типы результатов запросов (Discriminated Union) ---

export type FetchErrorReason = 'not-found' | 'network' | 'aborted' | 'invalid-response';

export type ApiResult<T> = { ok: true; data: T } | { ok: false; reason: FetchErrorReason };

export type SearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: WeatherResult }
  | { status: 'error'; message: string };
