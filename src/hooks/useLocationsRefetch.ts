import { useEffect, useRef, type Dispatch } from 'react';
import { fetchCurrentWeather, getWeatherErrorMessage } from '../api/weather';
import type { SavedLocationAction } from '../state/savedLocations';
import type { SavedLocation } from '../types';

const runLocationRefetch = async (
  location: SavedLocation,
  controller: AbortController,
  controllers: Map<string, AbortController>,
  dispatch: Dispatch<SavedLocationAction>,
) => {
  const result = await fetchCurrentWeather(
    location.latitude,
    location.longitude,
    controller.signal,
  );
  if (controllers.get(location.id) === controller) {
    controllers.delete(location.id);
  }

  if (!result.ok) {
    if (result.reason === 'aborted') {
      return;
    }
    dispatch({
      type: 'refetchFailed',
      payload: {
        id: location.id,
        error: getWeatherErrorMessage(result.reason),
      },
    });
    return;
  }

  dispatch({
    type: 'refetchSucceeded',
    payload: {
      id: location.id,
      weather: result.data,
    },
  });
};

export const useLocationsRefetch = (
  locations: SavedLocation[],
  dispatch: Dispatch<SavedLocationAction>,
) => {
  const controllersRef = useRef<Map<string, AbortController>>(new Map());

  useEffect(() => {
    const controllers = controllersRef.current;
    for (const location of locations) {
      if (location.status !== 'loading' || controllers.has(location.id)) {
        continue;
      }

      const controller = new AbortController();
      controllers.set(location.id, controller);
      void runLocationRefetch(location, controller, controllers, dispatch);
    }
  }, [locations, dispatch]);

  useEffect(() => {
    const controllers = controllersRef.current;
    return () => {
      controllers.forEach((controller) => controller.abort());
      controllers.clear();
    };
  }, []);

  const cancelRefetch = (id: string) => {
    const controller = controllersRef.current.get(id);
    if (controller) {
      controller.abort();
      controllersRef.current.delete(id);
    }
  };

  return { cancelRefetch };
};
