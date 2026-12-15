import type {
  ApiResult,
  CurrentWeatherData,
  FetchErrorReason,
  GeoLocation,
  RawForecastResponse,
  RawGeocodingResponse,
} from '../types/weather';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isAbortError = (error: unknown): boolean =>
  (error instanceof Error || error instanceof DOMException) && error.name === 'AbortError';

export const getWeatherErrorMessage = (reason: FetchErrorReason): string => {
  switch (reason) {
    case 'not-found':
      return 'City not found. Check the spelling.';
    case 'network':
      return 'Network error. Please try again.';
    case 'invalid-response':
      return 'Invalid response from the weather service.';
    case 'aborted':
      return '';
  }
};

export const isGeoResponse = (data: unknown): data is RawGeocodingResponse => {
  if (!isRecord(data) || ('error' in data && data.error === true)) {
    return false;
  }

  if (!('results' in data) || data.results === undefined) {
    return true;
  }

  if (!Array.isArray(data.results)) {
    return false;
  }

  if (data.results.length === 0) {
    return true;
  }

  const first: unknown = data.results[0];
  if (!isRecord(first)) {
    return false;
  }

  return (
    typeof first.name === 'string' &&
    typeof first.latitude === 'number' &&
    typeof first.longitude === 'number'
  );
};

export const isForecastResponse = (data: unknown): data is RawForecastResponse => {
  if (!isRecord(data) || !('current' in data) || !isRecord(data.current)) {
    return false;
  }

  return (
    typeof data.current.temperature_2m === 'number' && typeof data.current.weather_code === 'number'
  );
};

export const geocodeCity = async (
  city: string,
  signal?: AbortSignal,
): Promise<ApiResult<GeoLocation>> => {
  const url = `${GEOCODING_URL}?name=${encodeURIComponent(city)}&count=1`;

  try {
    const response = await fetch(url, { signal });
    if (!response.ok) {
      return { ok: false, reason: 'network' };
    }

    const rawData: unknown = await response.json();
    if (!isGeoResponse(rawData)) {
      return { ok: false, reason: 'invalid-response' };
    }

    const firstResult = rawData.results?.[0];
    if (!firstResult) {
      return { ok: false, reason: 'not-found' };
    }

    return {
      ok: true,
      data: {
        name: firstResult.name,
        latitude: firstResult.latitude,
        longitude: firstResult.longitude,
      },
    };
  } catch (error: unknown) {
    if (isAbortError(error)) {
      return { ok: false, reason: 'aborted' };
    }
    return { ok: false, reason: 'network' };
  }
};

export const fetchCurrentWeather = async (
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<ApiResult<CurrentWeatherData>> => {
  const url = `${FORECAST_URL}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code`;

  try {
    const response = await fetch(url, { signal });
    if (!response.ok) {
      return { ok: false, reason: 'network' };
    }

    const rawData: unknown = await response.json();
    if (!isForecastResponse(rawData)) {
      return { ok: false, reason: 'invalid-response' };
    }

    return {
      ok: true,
      data: {
        tempC: rawData.current.temperature_2m,
        code: rawData.current.weather_code,
        fetchedAt: Date.now(),
      },
    };
  } catch (error: unknown) {
    if (isAbortError(error)) {
      return { ok: false, reason: 'aborted' };
    }
    return { ok: false, reason: 'network' };
  }
};
