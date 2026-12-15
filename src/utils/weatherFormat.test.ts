import { formatTemp, getWeatherDescription } from './weatherFormat';

describe('formatTemp', () => {
  it('formats Celsius temperatures and normalizes -0 to 0', () => {
    expect(formatTemp(20, 'metric')).toBe('20°C');
    expect(formatTemp(0, 'metric')).toBe('0°C');
    expect(formatTemp(-0.4, 'metric')).toBe('0°C');
    expect(formatTemp(-5.6, 'metric')).toBe('-6°C');
  });

  it('converts and formats Fahrenheit temperatures', () => {
    expect(formatTemp(20, 'imperial')).toBe('68°F');
    expect(formatTemp(0, 'imperial')).toBe('32°F');
    expect(formatTemp(-18, 'imperial')).toBe('0°F');
    expect(formatTemp(-10, 'imperial')).toBe('14°F');
  });
});

describe('getWeatherDescription', () => {
  it.each([
    [0, 'Clear sky'],
    [1, 'Mainly clear'],
    [2, 'Partly cloudy'],
    [3, 'Overcast'],
    [45, 'Fog'],
    [48, 'Fog'],
    [51, 'Drizzle'],
    [57, 'Drizzle'],
    [61, 'Rain'],
    [80, 'Rain'],
    [71, 'Snow'],
    [85, 'Snow'],
    [95, 'Thunderstorm'],
    [99, 'Thunderstorm'],
    [999, 'Unknown weather'],
  ])('maps WMO code %i to "%s"', (code, expected) => {
    expect(getWeatherDescription(code)).toBe(expected);
  });
});
