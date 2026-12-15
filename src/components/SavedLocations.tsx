import type { SavedLocation } from '../types';
import { SavedLocationItem } from './SavedLocationItem';

interface SavedLocationsProps {
  locations: SavedLocation[];
  onRefetch: (id: string) => void;
  onRemove: (id: string) => void;
}

export function SavedLocations({ locations, onRefetch, onRemove }: SavedLocationsProps) {
  return (
    <section className="saved-locations" aria-label="Saved locations">
      <h2>Saved Locations</h2>
      {locations.length === 0 ? (
        <p>No saved locations yet</p>
      ) : (
        <ul className="saved-locations-list">
          {locations.map((location) => (
            <SavedLocationItem
              key={location.id}
              location={location}
              onRefetch={onRefetch}
              onRemove={onRemove}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
