
import type { Trip } from '../types/trip'

export const trips: Trip[] = [
  {
    id: 'rajasthan-2025',
    title: 'A Journey Through Rajasthan',
    year: 2025,
    startLocationId: 'delhi',
    locationIds: ['jaipur', 'udaipur'],
  },
  {
    id: 'jaipur-2026',
    title: 'A Weekend in Jaipur',
    year: 2026,
    startLocationId: 'delhi',
    locationIds: ['jaipur'],
  },
  {
    id: 'goa-2026',
    title: 'Coastal Escape',
    year: 2026,
    startLocationId: 'mumbai',
    locationIds: ['goa'],
  },
]
