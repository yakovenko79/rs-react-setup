import type { SavedLocation } from '../types';
import { formatTemp, getWeatherDescription } from '../utils/weatherFormat';

interface SavedLocationItemProps {
  location: SavedLocation;
  onRefetch: (id: string) => void;
  onRemove: (id: string) => void;
}

export function SavedLocationItem({ location, onRefetch, onRemove }: SavedLocationItemProps) {
  const isLoading = location.status === 'loading';

  return (
    <li className="saved-location-item">
      <div className="saved-location-info">
        <h3>{location.name}</h3>
        {location.weather && (
          <p>
            {formatTemp(location.weather.tempC, location.units)} —{' '}
            {getWeatherDescription(location.weather.code)}
          </p>
        )}
        {isLoading && <output>Updating...</output>}
        {location.status === 'error' && location.error && <p role="alert">{location.error}</p>}
      </div>

      <div className="saved-location-actions">
        <button type="button" onClick={() => onRefetch(location.id)} disabled={isLoading}>
          Refetch
        </button>
        <button type="button" onClick={() => onRemove(location.id)}>
          Remove
        </button>
      </div>
    </li>
  );
}
