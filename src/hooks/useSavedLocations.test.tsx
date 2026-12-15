import { act, renderHook, waitFor } from '@testing-library/react';
import { useSavedLocations } from './useSavedLocations';
import type { WeatherResult } from '../types';

const weatherResult: WeatherResult = {
  name: 'London',
  latitude: 51.5,
  longitude: -0.13,
  units: 'metric',
  tempC: 8,
  code: 1,
  fetchedAt: 1000,
};

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('useSavedLocations — collection & persistence', () => {
  it('starts empty, adds unique locations and removes by id', () => {
    const { result } = renderHook(() => useSavedLocations());
    expect(result.current.locations).toEqual([]);

    act(() => {
      result.current.addLocation(weatherResult);
    });
    expect(result.current.locations).toHaveLength(1);
    expect(result.current.locations[0]?.status).toBe('success');
    expect(typeof result.current.locations[0]?.id).toBe('string');

    act(() => {
      result.current.addLocation(weatherResult);
    });
    expect(result.current.locations).toHaveLength(1);

    const addedId = result.current.locations[0]?.id ?? '';
    act(() => {
      result.current.removeLocation(addedId);
    });
    expect(result.current.locations).toEqual([]);
  });

  it('persists saved locations to localStorage and restores on remount', () => {
    const { result, unmount } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.addLocation(weatherResult);
    });

    const stored = window.localStorage.getItem('weather-dashboard:saved-locations');
    expect(stored).not.toBeNull();
    unmount();

    const { result: remounted } = renderHook(() => useSavedLocations());
    expect(remounted.current.locations).toHaveLength(1);
    expect(remounted.current.locations[0]?.name).toBe('London');
  });
});

describe('useSavedLocations — refetch lifecycle', () => {
  it('transitions from loading to success and updates weather data', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ current: { temperature_2m: 12, weather_code: 2 } }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => useSavedLocations());
    act(() => {
      result.current.addLocation(weatherResult);
    });

    const id = result.current.locations[0]?.id ?? '';
    act(() => {
      result.current.refetchLocation(id);
    });
    expect(result.current.locations[0]?.status).toBe('loading');

    await waitFor(() => {
      expect(result.current.locations[0]?.status).toBe('success');
    });
    expect(result.current.locations[0]?.weather?.tempC).toBe(12);
    expect(result.current.locations[0]?.weather?.code).toBe(2);
  });

  it('sets error status and preserves cached weather when refetch fails', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('Network down'));
    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => useSavedLocations());
    act(() => {
      result.current.addLocation(weatherResult);
    });

    const id = result.current.locations[0]?.id ?? '';
    act(() => {
      result.current.refetchLocation(id);
    });

    await waitFor(() => {
      expect(result.current.locations[0]?.status).toBe('error');
    });
    expect(result.current.locations[0]?.error).toBe('Network error. Please try again.');
    expect(result.current.locations[0]?.weather?.tempC).toBe(8);
  });
});

describe('useSavedLocations — cancellation', () => {
  it('aborts in-flight refetch signal when location is removed', () => {
    let capturedSignal: AbortSignal | undefined;
    const fetchMock = vi.fn((_url: string, init?: RequestInit) => {
      capturedSignal = init?.signal ?? undefined;
      return new Promise(() => {});
    });
    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => useSavedLocations());
    act(() => {
      result.current.addLocation(weatherResult);
    });

    const id = result.current.locations[0]?.id ?? '';
    act(() => {
      result.current.refetchLocation(id);
    });
    expect(capturedSignal?.aborted).toBe(false);

    act(() => {
      result.current.removeLocation(id);
    });
    expect(capturedSignal?.aborted).toBe(true);
    expect(result.current.locations).toEqual([]);
  });
});
