import type { Units } from '../types';

export const formatTemp = (tempC: number, units: Units): string => {
  if (units === 'imperial') {
    const tempF = Math.round((tempC * 9) / 5 + 32) + 0;
    return `${tempF}°F`;
  }

  const roundedC = Math.round(tempC) + 0;
  return `${roundedC}°C`;
};

export const getWeatherDescription = (code: number): string => {
  if (code === 0) {
    return 'Clear sky';
  }
  if (code === 1) {
    return 'Mainly clear';
  }
  if (code === 2) {
    return 'Partly cloudy';
  }
  if (code === 3) {
    return 'Overcast';
  }
  if (code === 45 || code === 48) {
    return 'Fog';
  }
  if (code >= 51 && code <= 57) {
    return 'Drizzle';
  }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return 'Rain';
  }
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) {
    return 'Snow';
  }
  if (code >= 95 && code <= 99) {
    return 'Thunderstorm';
  }

  return 'Unknown weather';
};
