// asks the browser where the user is. the IP is added server side, a page can't
// see its own public IP.

export interface Coords {
  lat: number;
  lng: number;
  accuracy: number; // metres
}

// browser error codes come back as numbers, turn them into something readable
function messageFor(error: GeolocationPositionError): string {
  if (error.code === error.PERMISSION_DENIED) {
    return 'Location is blocked. Allow it for this site, then try again.';
  }
  if (error.code === error.POSITION_UNAVAILABLE) {
    return 'Could not get a location fix. Check that GPS or wifi is on.';
  }
  if (error.code === error.TIMEOUT) {
    return 'Getting your location took too long. Try again.';
  }
  return 'Could not read your location.';
}

export function getCurrentCoords(): Promise<Coords> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('This browser cannot share a location.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy
        }),
      (error) => reject(new Error(messageFor(error))),
      // no cached fix, we need to know where they are right now
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  });
}
