declare module '*.geojson' {
  import type { IndiaStatesData } from './geo'

  const data: IndiaStatesData

  export default data
}