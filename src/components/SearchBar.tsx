import { useState, type ChangeEvent, type SubmitEvent } from 'react';
import { isUnits, UNITS, type Units } from '../types';

interface SearchBarProps {
  onSearch: (city: string, units: Units) => void;
  disabled?: boolean;
}

export const SearchBar = ({ onSearch, disabled = false }: SearchBarProps) => {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const handleUnitsChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const { value } = event.target;
    if (isUnits(value)) setUnits(value);
  };
  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedCity = city.trim();
    if (!trimmedCity) return;
    onSearch(trimmedCity, units);
  };
  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="city">City</label>
        <input
          id="city"
          name="city"
          type="text"
          autoComplete="off"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          disabled={disabled}
        />
      </div>
      <div className="field">
        <label htmlFor="units">Units</label>
        <select
          id="units"
          name="units"
          value={units}
          onChange={handleUnitsChange}
          disabled={disabled}
        >
          {UNITS.map((unit) => (
            <option key={unit} value={unit}>
              {unit === 'metric' ? '°C' : '°F'}
            </option>
          ))}
        </select>
      </div>
      <button type="submit" disabled={disabled || !city.trim()}>
        Search
      </button>
    </form>
  );
};
