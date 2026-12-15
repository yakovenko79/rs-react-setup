import { fetchCurrentWeather, geocodeCity, getWeatherErrorMessage } from './weather';

const mockResponse = (body: unknown, ok = true) => ({
  ok,
  json: () => Promise.resolve(body),
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('geocodeCity — success & not-found', () => {
  it('returns coordinates for a found city and encodes city name in URL', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        mockResponse({ results: [{ name: 'New York', latitude: 40.71, longitude: -74.01 }] }),
      );
    vi.stubGlobal('fetch', fetchMock);

    const result = await geocodeCity('New York', new AbortController().signal);

    expect(result).toEqual({
      ok: true,
      data: { name: 'New York', latitude: 40.71, longitude: -74.01 },
    });
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('name=New%20York');
  });

  it('returns not-found when results array is empty or missing', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    fetchMock.mockResolvedValueOnce(mockResponse({ results: [] }));
    expect(await geocodeCity('Atlantis')).toEqual({ ok: false, reason: 'not-found' });

    fetchMock.mockResolvedValueOnce(mockResponse({ generationtime_ms: 0.05 }));
    expect(await geocodeCity('Nowhere')).toEqual({ ok: false, reason: 'not-found' });
  });
});

describe('geocodeCity — errors', () => {
  it('returns network on HTTP error or rejected fetch', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    fetchMock.mockResolvedValueOnce(mockResponse({}, false));
    expect(await geocodeCity('London')).toEqual({ ok: false, reason: 'network' });

    fetchMock.mockRejectedValueOnce(new Error('Network down'));
    expect(await geocodeCity('London')).toEqual({ ok: false, reason: 'network' });
  });

  it('returns invalid-response on API error or malformed payload', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    fetchMock.mockResolvedValueOnce(mockResponse({ error: true, reason: 'Bad param' }));
    expect(await geocodeCity('London')).toEqual({ ok: false, reason: 'invalid-response' });

    fetchMock.mockResolvedValueOnce(mockResponse({ results: [{ name: 123 }] }));
    expect(await geocodeCity('London')).toEqual({ ok: false, reason: 'invalid-response' });
  });

  it('returns aborted on AbortError', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new DOMException('Aborted', 'AbortError'));
    vi.stubGlobal('fetch', fetchMock);

    expect(await geocodeCity('London')).toEqual({ ok: false, reason: 'aborted' });
  });
});

describe('fetchCurrentWeather — success & errors', () => {
  it('returns parsed weather data with timestamp on success', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_700_000_000_000);

    const fetchMock = vi
      .fn()
      .mockResolvedValue(mockResponse({ current: { temperature_2m: 8.5, weather_code: 1 } }));
    vi.stubGlobal('fetch', fetchMock);

    expect(await fetchCurrentWeather(51.5, -0.13)).toEqual({
      ok: true,
      data: { tempC: 8.5, code: 1, fetchedAt: 1_700_000_000_000 },
    });
  });

  it('returns network, invalid-response or aborted on failures', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    fetchMock.mockResolvedValueOnce(mockResponse({}, false));
    expect(await fetchCurrentWeather(51.5, -0.13)).toEqual({ ok: false, reason: 'network' });

    fetchMock.mockResolvedValueOnce(
      mockResponse({ current: { temperature_2m: '8', weather_code: 1 } }),
    );
    expect(await fetchCurrentWeather(51.5, -0.13)).toEqual({
      ok: false,
      reason: 'invalid-response',
    });

    fetchMock.mockRejectedValueOnce(new DOMException('Aborted', 'AbortError'));
    expect(await fetchCurrentWeather(51.5, -0.13)).toEqual({ ok: false, reason: 'aborted' });
  });
});

describe('getWeatherErrorMessage', () => {
  it('maps each non-aborted reason to a human-readable message', () => {
    expect(getWeatherErrorMessage('not-found')).toBe('City not found. Check the spelling.');
    expect(getWeatherErrorMessage('network')).toBe('Network error. Please try again.');
    expect(getWeatherErrorMessage('invalid-response')).toBe(
      'Invalid response from the weather service.',
    );
  });
});
