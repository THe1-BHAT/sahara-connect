// Single source of truth for verified Bangalore hospitals used by the
// Emergency Dashboard map, the AdminPortal launch form, and the
// initial seed campaigns.
//
// Add a new hospital here and it becomes available everywhere.

export interface HospitalCoords {
  lat: number;
  lng: number;
}

export const HOSPITAL_LOCATIONS: Record<string, HospitalCoords> = {
  'Manipal Hospital, HAL Road': { lat: 12.9592, lng: 77.6444 },
  'Apollo Hospitals, Jayanagar': { lat: 12.925, lng: 77.5938 },
  'Fortis Hospital, Bannerghatta': { lat: 12.8943, lng: 77.598 },
  'Aster CMI, Hebbal': { lat: 13.0416, lng: 77.5942 },
};

// Bengaluru city center — used as a fallback when an unknown hospital is
// submitted. Keeps the campaign visible on the map rather than dropping
// it at lat 0, lng 0.
export const FALLBACK_COORDS: HospitalCoords = {
  lat: 12.9716,
  lng: 77.5946,
};

export const HOSPITAL_NAMES = Object.keys(HOSPITAL_LOCATIONS);

export function getHospitalCoords(name: string): HospitalCoords {
  return HOSPITAL_LOCATIONS[name] ?? FALLBACK_COORDS;
}
