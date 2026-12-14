import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { fetchCurrentWeather, geocodeCity, getWeatherErrorMessage } from './api/weather';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ErrorTrigger } from './components/ErrorTrigger';
import { SavedLocations } from './components/SavedLocations';
import { SearchBar } from './components/SearchBar';
import { WeatherCard } from './components/WeatherCard';
import { useSavedLocations } from './hooks/useSavedLocations';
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
  const { locations, isSaved, addLocation, refetchLocation, removeLocation } = useSavedLocations();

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

  const currentData = searchState.status === 'success' ? searchState.data : null;

  return (
    <main className="app">
      <h1>Weather Dashboard</h1>
      <SearchBar
        onSearch={(city, units) => setSearch({ city, units })}
        disabled={searchState.status === 'loading'}
      />
      <ErrorBoundary>
        <section className="current-weather" aria-label="Current weather">
          <WeatherCard
            state={searchState}
            onSave={currentData ? () => addLocation(currentData) : undefined}
            isSaved={currentData ? isSaved(currentData) : false}
          />
        </section>
        <SavedLocations
          locations={locations}
          onRefetch={refetchLocation}
          onRemove={removeLocation}
        />
        <ErrorTrigger />
      </ErrorBoundary>
    </main>
  );
}
