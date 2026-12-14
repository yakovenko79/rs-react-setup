import { useReducer } from 'react';
import {
  createSavedLocation,
  hasSavedLocation,
  savedLocationsReducer,
} from '../state/savedLocations';
import type { WeatherResult } from '../types';
import { useLocationsRefetch } from './useLocationsRefetch';

export const useSavedLocations = () => {
  const [locations, dispatch] = useReducer(savedLocationsReducer, []);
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
