import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { fetchCurrentWeather, geocodeCity, getWeatherErrorMessage } from './api/weather';
import { SearchBar } from './components/SearchBar';
import type { SearchState, Units } from './types';
import './App.css';

const loadWeather = async (
  search: { city: string; units: Units },
  signal: AbortSignal,
  setSearchState: Dispatch<SetStateAction<SearchState>>,
) => {
  setSearchState({ status: 'loading' });

  const geoResult = await geocodeCity(search.city, signal);
  if (!geoResult.ok) {
    if (geoResult.reason === 'aborted') {
      return;
    }
    setSearchState({
      status: 'error',
      message: getWeatherErrorMessage(geoResult.reason),
    });
    return;
  }

  const weatherResult = await fetchCurrentWeather(
    geoResult.data.latitude,
    geoResult.data.longitude,
    signal,
  );
  if (!weatherResult.ok) {
    if (weatherResult.reason === 'aborted') {
      return;
    }
    setSearchState({
      status: 'error',
      message: getWeatherErrorMessage(weatherResult.reason),
    });
    return;
  }

  setSearchState({
    status: 'success',
    data: {
      ...geoResult.data,
      ...weatherResult.data,
      units: search.units,
    },
  });
};

export function App() {
  const [search, setSearch] = useState<{ city: string; units: Units } | null>(null);
  const [searchState, setSearchState] = useState<SearchState>({ status: 'idle' });

  const handleSearch = (city: string, units: Units) => {
    setSearch({ city, units });
  };

  useEffect(() => {
    if (!search) {
      return;
    }

    const controller = new AbortController();

    void loadWeather(search, controller.signal, setSearchState);

    return () => {
      controller.abort();
    };
  }, [search]);

  return (
    <main className="app">
      <h1>Weather Dashboard</h1>
      <SearchBar onSearch={handleSearch} disabled={searchState.status === 'loading'} />
      <section className="current-weather" aria-label="Current weather">
        {searchState.status === 'idle' && <p>Enter a city to see the weather</p>}
        {searchState.status === 'loading' && <p>Loading...</p>}
        {searchState.status === 'error' && <p role="alert">{searchState.message}</p>}
        {searchState.status === 'success' && (
          <p>
            {searchState.data.name}: {searchState.data.tempC}°C ({searchState.data.units})
          </p>
        )}
      </section>
      <section className="saved-locations" aria-label="Saved locations"></section>
    </main>
  );
}
