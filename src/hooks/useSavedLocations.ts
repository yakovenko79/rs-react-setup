import { useReducer } from 'react';
import {
  createSavedLocation,
  hasSavedLocation,
  parseSavedLocations,
  savedLocationsReducer,
} from '../state/savedLocations';
import type { SavedLocation, WeatherResult } from '../types';
import { useLocalStorage, readFromLocalStorage } from './useLocalStorage';
import { useLocationsRefetch } from './useLocationsRefetch';

const STORAGE_KEY = 'weather-dashboard:saved-locations';

const loadInitialLocations = (): SavedLocation[] =>
  readFromLocalStorage(STORAGE_KEY, [], parseSavedLocations);

export const useSavedLocations = () => {
  const [locations, dispatch] = useReducer(savedLocationsReducer, undefined, loadInitialLocations);
  useLocalStorage(STORAGE_KEY, locations);
  const { cancelRefetch } = useLocationsRefetch(locations, dispatch);

  const isSaved = (result: WeatherResult): boolean => hasSavedLocation(locations, result);

  const addLocation = (result: WeatherResult) => {
    if (isSaved(result)) {
      return;
    }
    dispatch({
      type: 'add',
      payload: createSavedLocation(result, crypto.randomUUID()),
    });
  };

  const refetchLocation = (id: string) => {
    dispatch({ type: 'refetchStarted', payload: { id } });
  };

  const removeLocation = (id: string) => {
    cancelRefetch(id);
    dispatch({ type: 'remove', payload: { id } });
  };

  return {
    locations,
    isSaved,
    addLocation,
    refetchLocation,
    removeLocation,
  };
};
