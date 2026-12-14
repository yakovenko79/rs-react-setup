import type { SearchState } from '../types';
import { formatTemp, getWeatherDescription } from '../utils/weatherFormat';

interface WeatherCardProps {
  state: SearchState;
}

export function WeatherCard({ state }: WeatherCardProps) {
  if (state.status === 'idle') {
    return <p>Enter a city to see the weather</p>;
  }

  if (state.status === 'loading') {
    return <output>Loading...</output>;
  }

  if (state.status === 'error') {
    return <p role="alert">{state.message}</p>;
  }

  const { name, tempC, code, units } = state.data;

  return (
    <article className="weather-card">
      <h2>{name}</h2>
      <p className="weather-temp">{formatTemp(tempC, units)}</p>
      <p className="weather-desc">{getWeatherDescription(code)}</p>
    </article>
  );
}
