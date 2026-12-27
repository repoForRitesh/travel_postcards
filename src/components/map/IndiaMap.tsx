
import { useMemo } from 'react'
import indiaStatesRaw from '../../data/india-states.geojson?raw'
import { createIndiaMapPaths } from '../../utils/mapProjection'
import type { IndiaStatesData } from '../../types/geo'

const MAP_WIDTH = 900
const MAP_HEIGHT = 850

const indiaStates = JSON.parse(indiaStatesRaw) as IndiaStatesData

function IndiaMap() {
  const states = useMemo(() => {
    return createIndiaMapPaths(
      indiaStates,
      MAP_WIDTH,
      MAP_HEIGHT,
      24,
    )
  }, [])

  return (
    <svg
      viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
      role="img"
      aria-label="Map of India showing state and union territory boundaries"
      className="h-auto w-full"
    >
      <g>
        {states.map((state) => (
          <path
            key={state.id}
            d={state.path}
            fill="#e9e6da"
            stroke="#a9a493"
            strokeWidth="1.1"
            strokeLinejoin="round"
            className="transition-colors duration-200 hover:fill-[#d8d4c5]"
          >
            <title>{state.name}</title>
          </path>
        ))}
      </g>
    </svg>
  )
}

export default IndiaMap
