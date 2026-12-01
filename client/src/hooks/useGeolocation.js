import { useCallback, useState } from 'react';

export function useGeolocation() {
  const [coords, setCoords] = useState(null);
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState(null);

  const isSupported = typeof navigator !== 'undefined' && 'geolocation' in navigator;

  const locate = useCallback(() => {
    if (!isSupported) {
      const msg = 'Geolocation is not supported by your browser.';
      setError(msg);
      return Promise.reject(new Error(msg));
    }

    setIsLocating(true);
    setError(null);

    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const next = [position.coords.latitude, position.coords.longitude];
          setCoords(next);
          setIsLocating(false);
          resolve(next);
        },
        (geoErr) => {
          let message = 'Unable to retrieve your current location.';
          if (geoErr.code === geoErr.PERMISSION_DENIED) {
            message = 'Location access was denied. Enable browser location permissions or select a campus place.';
          } else if (geoErr.code === geoErr.TIMEOUT) {
            message = 'Location request timed out. Please try again.';
          }
          setError(message);
          setIsLocating(false);
          reject(new Error(message));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 30000,
        }
      );
    });
  }, [isSupported]);

  return { coords, isLocating, error, isSupported, locate };
}
