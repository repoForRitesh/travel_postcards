import { useEffect, useMemo, useRef, useState } from 'react'
import { locations } from '../../data/locations'
import { createIndiaMapPaths, projectLocations } from '../../utils/mapProjection'
import type { IndiaStatesData } from '../../types/geo'
import { trips } from '../../data/trips'
import type { Trip } from '../../types/trip'


const MAP_WIDTH = 900
const MAP_HEIGHT = 850

interface IndiaMapProps {
  onTripSelect: (trip: Trip) => void
}

function IndiaMap({ onTripSelect }: IndiaMapProps) {
  const [indiaStates, setIndiaStates] = useState<IndiaStatesData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [hoveredLocation, setHoveredLocation] = useState<string | null>(null)
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null)
  const [selectedTripId, setSelectedTripId] = useState<string | null>(null)
  const selectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (selectedLocation) {
      selectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
    }
  }, [selectedLocation])

  useEffect(() => {
    async function loadMapData() {
      try {
        const response = await fetch('/data/india-states.geojson')

        if (!response.ok) {
          throw new Error(`Failed to load map data (${response.status})`)
        }

        const data = (await response.json()) as IndiaStatesData
        setIndiaStates(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load map data')
      }
    }

    loadMapData()
  }, [])

  function handleLocationSelect(locationId: string) {
    setSelectedLocation(locationId)

    const matching = trips.filter(
      (trip) =>
        trip.locationIds.includes(locationId) ||
        trip.startLocationId === locationId,
    )

    setSelectedTripId(matching.length === 1 ? matching[0].id : null)
  }

  const states = useMemo(
    () =>
      indiaStates
        ? createIndiaMapPaths(indiaStates, MAP_WIDTH, MAP_HEIGHT, 24)
        : [],
    [indiaStates],
  )

  const markers = useMemo(
    () =>
      indiaStates
        ? projectLocations(locations, indiaStates, MAP_WIDTH, MAP_HEIGHT, 24)
        : [],
    [indiaStates],
  )

  if (error) {
    return <p className="py-12 text-sm text-red-700">{error}</p>
  }

  if (!indiaStates) {
    return <p className="py-12 text-sm text-[#827e70]">Loading map...</p>
  }

  const activeLocation = markers.find(
    (marker) => marker.id === hoveredLocation,
  )

  const selectedLocationName = locations.find(
    (location) => location.id === selectedLocation,
  )?.name

  const matchingTrips = trips.filter(
    (trip) =>
      trip.locationIds.includes(selectedLocation ?? '') ||
      trip.startLocationId === selectedLocation,
  )

  const selectedTrip = trips.find((trip) => trip.id === selectedTripId)

  function handleMarkerKeyDown(
    event: React.KeyboardEvent<SVGGElement>,
    locationId: string,
  ) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      handleLocationSelect(locationId)
    }
  }

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        role="group"
        aria-label="Interactive map of India showing visited locations"
        className="h-auto w-full overflow-visible"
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

        <g>
          {markers.map((marker) => {
            const isHovered = hoveredLocation === marker.id
            const isSelected = selectedLocation === marker.id

            return (
              <g
                key={marker.id}
                role="button"
                tabIndex={0}
                aria-label={`Select ${marker.name}`}
                aria-pressed={isSelected}
                onMouseEnter={() => setHoveredLocation(marker.id)}
                onMouseLeave={() => setHoveredLocation(null)}
                onFocus={() => setHoveredLocation(marker.id)}
                onBlur={() => setHoveredLocation(null)}
                onClick={() => handleLocationSelect(marker.id)}
                onKeyDown={(event) => handleMarkerKeyDown(event, marker.id)}
                className="cursor-pointer outline-none"
              >
                <circle
                  cx={marker.x}
                  cy={marker.y}
                  r={isHovered || isSelected ? 12 : 9}
                  fill="#ad735e"
                  opacity="0.16"
                />

                <circle
                  cx={marker.x}
                  cy={marker.y}
                  r={isHovered || isSelected ? 6 : 5}
                  fill="#ad735e"
                  stroke="#f7f4ec"
                  strokeWidth="2"
                  className="transition-all duration-200"
                />
              </g>
            )
          })}
        </g>

        {activeLocation && (
          <g pointerEvents="none">
            <rect
              x={activeLocation.x - 42}
              y={activeLocation.y - 34}
              width="84"
              height="23"
              rx="4"
              fill="#292820"
            />
            <text
              x={activeLocation.x}
              y={activeLocation.y - 19}
              textAnchor="middle"
              fontSize="12"
              fill="#f7f4ec"
            >
              {activeLocation.name}
            </text>
          </g>
        )}
      </svg>

      <div
        ref={selectionRef}
        className="mt-6 min-h-24 text-center"
      >
        {!selectedLocation && (
          <p className="text-xs tracking-widest text-[#9a927f]">
            SELECT A MARKER TO EXPLORE
          </p>
        )}

        {selectedLocation && (
          <div className="space-y-4">
            <div>
              <p className="text-xs tracking-widest text-[#9a927f]">
                SELECTED LOCATION
              </p>
              <h3 className="mt-1 font-serif text-2xl">
                {selectedLocationName}
              </h3>
            </div>

            {matchingTrips.length === 0 && (
              <p className="text-sm text-[#827e70]">
                No trips associated with this location yet.
              </p>
            )}

            {matchingTrips.length > 1 && (
              <div className="mx-auto max-w-md space-y-2">
                <p className="text-xs tracking-widest text-[#9a927f]">
                  YOUR JOURNEYS
                </p>

                {matchingTrips.map((trip) => (
                  <button
                    key={trip.id}
                    type="button"
                    onClick={() => setSelectedTripId(trip.id)}
                    className={`flex w-full items-center justify-between border-b px-3 py-3 text-left transition-colors ${
                      selectedTripId === trip.id
                        ? 'border-[#ad735e] text-[#292820]'
                        : 'border-[#dedace] text-[#827e70] hover:text-[#292820]'
                    }`}
                  >
                    <span className="font-serif text-lg">{trip.title}</span>
                    <span className="text-sm">{trip.year}</span>
                  </button>
                ))}
              </div>
            )}

            {matchingTrips.length === 1 && (
              <p className="text-sm text-[#827e70]">
                Journey selected: {matchingTrips[0].title} ({matchingTrips[0].year})
              </p>
            )}

            {selectedTrip && (
              <div className="space-y-3">
                <p className="text-sm text-[#827e70]">
                  Selected journey: {selectedTrip.title}
                </p>

                <button
                  type="button"
                  onClick={() => onTripSelect(selectedTrip)}
                  className="border border-[#ad735e] px-6 py-3 text-sm tracking-wide text-[#292820] transition-colors hover:bg-[#ad735e] hover:text-[#f7f4ec]"
                >
                  Explore this journey →
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default IndiaMap
