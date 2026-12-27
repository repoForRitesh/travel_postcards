import { geoMercator, geoPath } from 'd3-geo'
import type { IndiaStatesData } from '../types/geo'

export interface ProjectedState {
  id: string
  name: string
  path: string
}

export function createIndiaMapPaths(
  data: IndiaStatesData,
  width: number,
  height: number,
  padding = 20,
): ProjectedState[] {
  const projection = geoMercator().fitExtent(
    [
      [padding, padding],
      [width - padding, height - padding],
    ],
    data,
  )

  const pathGenerator = geoPath(projection)

  return data.features.map((feature) => ({
    id: feature.properties.slug,
    name: feature.properties.name,
    path: pathGenerator(feature) ?? '',
  }))
}