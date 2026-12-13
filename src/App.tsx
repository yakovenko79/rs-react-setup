import { useState } from 'react';
import { SearchBar } from './components/SearchBar';
import type { Units } from './types';
import './App.css';

export function App() {
  const [search, setSearch] = useState<{ city: string; units: Units } | null>(null);

  const handleSearch = (city: string, units: Units) => {
    setSearch({ city, units });
  };
  return (
    <main className="app">
      <h1>Weather Dashboard</h1>
      <SearchBar onSearch={handleSearch} />
      <section className="current-weather" aria-label="Current weather">
        {search ? (
          <p>
            Search: {search.city} ({search.units})
          </p>
        ) : (
          <p>Enter a city to see the weather</p>
        )}
      </section>
      <section className="saved-locations" aria-label="Saved locations"></section>
    </main>
  );
}
