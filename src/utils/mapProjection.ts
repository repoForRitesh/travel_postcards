
import { geoMercator, geoPath } from 'd3-geo'
import type { IndiaStatesData } from '../types/geo'
import type { Location } from '../types/location'

export interface ProjectedState {
  id: string
  name: string
  path: string
}

export interface ProjectedLocation {
  id: string
  name: string
  x: number
  y: number
}

function createProjection(
  data: IndiaStatesData,
  width: number,
  height: number,
  padding: number,
) {
  return geoMercator().fitExtent(
    [
      [padding, padding],
      [width - padding, height - padding],
    ],
    data,
  )
}

export function createIndiaMapPaths(
  data: IndiaStatesData,
  width: number,
  height: number,
  padding = 20,
): ProjectedState[] {
  const projection = createProjection(data, width, height, padding)
  const pathGenerator = geoPath(projection)

  return data.features.map((feature) => ({
    id: feature.properties.slug,
    name: feature.properties.name,
    path: pathGenerator(feature) ?? '',
  }))
}

export function projectLocations(
  locations: Location[],
  data: IndiaStatesData,
  width: number,
  height: number,
  padding = 20,
): ProjectedLocation[] {
  const projection = createProjection(data, width, height, padding)

  return locations.flatMap((location) => {
    const point = projection(location.coordinates)

    if (!point) return []

    return [
      {
        id: location.id,
        name: location.name,
        x: point[0],
        y: point[1],
      },
    ]
  })
}
