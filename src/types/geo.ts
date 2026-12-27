import type { FeatureCollection, MultiPolygon, Polygon } from 'geojson'

export interface StateProperties {
  name: string
  slug: string
  abbr: string
  type: 'state' | 'union-territory'
  region: string
}

export type IndiaStateGeometry = Polygon | MultiPolygon

export type IndiaStatesData = FeatureCollection<
  IndiaStateGeometry,
  StateProperties
>