import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { createIndiaMapPaths, projectLocations } from '../../utils/mapProjection'
import type { IndiaStatesData } from '../../types/geo'
import type { Location } from '../../types/location'

interface JourneyRouteMapProps {
  startLocation: Location
  destination: Location
}

const MAP_WIDTH = 900
const MAP_HEIGHT = 750

function JourneyRouteMap({
  startLocation,
  destination,
}: JourneyRouteMapProps) {
  const [indiaStates, setIndiaStates] = useState<IndiaStatesData | null>(null)

  const svgRef = useRef<SVGSVGElement>(null)
  const routeRef = useRef<SVGPathElement>(null)
  const planeRef = useRef<SVGGElement>(null)

  const destinationMarkerRef = useRef<SVGCircleElement>(null)
  const destinationLabelRef = useRef<SVGTextElement>(null)

  // Load India map data
  useEffect(() => {
    async function loadMapData() {
      const response = await fetch('/data/india-states.geojson')

      if (!response.ok) {
        throw new Error(`Failed to load map data (${response.status})`)
      }

      const data = (await response.json()) as IndiaStatesData
      setIndiaStates(data)
    }

    loadMapData()
  }, [])

  // Generate map state paths
  const states = useMemo(
    () =>
      indiaStates
        ? createIndiaMapPaths(indiaStates, MAP_WIDTH, MAP_HEIGHT, 30)
        : [],
    [indiaStates],
  )

  // Project journey locations onto the map
  const markers = useMemo(
    () =>
      indiaStates
        ? projectLocations(
            [startLocation, destination],
            indiaStates,
            MAP_WIDTH,
            MAP_HEIGHT,
            30,
          )
        : [],
    [indiaStates, startLocation, destination],
  )

  const startMarker = markers.find(
    (marker) => marker.id === startLocation.id,
  )

  const destinationMarker = markers.find(
    (marker) => marker.id === destination.id,
  )

  // Create curved journey route
  const routePath =
    startMarker && destinationMarker
      ? `M ${startMarker.x} ${startMarker.y} Q ${
          (startMarker.x + destinationMarker.x) / 2
        } ${Math.min(startMarker.y, destinationMarker.y) - 100} ${
          destinationMarker.x
        } ${destinationMarker.y}`
      : ''

  // Zoom into the journey region
  useEffect(() => {
    const svg = svgRef.current

    if (!svg || !startMarker || !destinationMarker) return

    const centerX = (startMarker.x + destinationMarker.x) / 2
    const centerY = (startMarker.y + destinationMarker.y) / 2

    const distanceX = Math.abs(startMarker.x - destinationMarker.x)
    const distanceY = Math.abs(startMarker.y - destinationMarker.y)

    const aspectRatio = MAP_WIDTH / MAP_HEIGHT

    let zoomWidth = Math.max(distanceX + 220, 260)
    let zoomHeight = Math.max(distanceY + 220, 220)

    if (zoomWidth / zoomHeight > aspectRatio) {
      zoomHeight = zoomWidth / aspectRatio
    } else {
      zoomWidth = zoomHeight * aspectRatio
    }

    const targetViewBox = {
      x: centerX - zoomWidth / 2,
      y: centerY - zoomHeight / 2,
      width: zoomWidth,
      height: zoomHeight,
    }

    const currentViewBox = {
      x: 0,
      y: 0,
      width: MAP_WIDTH,
      height: MAP_HEIGHT,
    }

    const timeline = gsap.timeline()

    timeline.to(currentViewBox, {
      ...targetViewBox,
      duration: 2,
      delay: 1,
      ease: 'power2.inOut',
      onUpdate: () => {
        svg.setAttribute(
          'viewBox',
          `${currentViewBox.x} ${currentViewBox.y} ${currentViewBox.width} ${currentViewBox.height}`,
        )
      },
    })

    return () => {
      timeline.kill()
    }
  }, [startMarker, destinationMarker])

  // Animate the route drawing
  useEffect(() => {
    const route = routeRef.current

    if (!route) return

    const pathLength = route.getTotalLength()

    gsap.set(route, {
      strokeDasharray: pathLength,
      strokeDashoffset: pathLength,
    })

    const timeline = gsap.timeline()

    timeline.to(route, {
      strokeDashoffset: 0,
      duration: 3,
      delay: 3,
      ease: 'power1.inOut',
    })

    return () => {
      timeline.kill()
    }
  }, [routePath])

  // Animate the airplane along the route
  useEffect(() => {
    const route = routeRef.current
    const plane = planeRef.current

    if (!route || !plane) return

    const pathLength = route.getTotalLength()
    const progress = { value: 0 }

    const positionPlane = () => {
        const distance = progress.value * pathLength

        const point = route.getPointAtLength(distance)

        const nextPoint = route.getPointAtLength(
        Math.min(distance + 1, pathLength),
        )

        const angle =
        (Math.atan2(
            nextPoint.y - point.y,
            nextPoint.x - point.x,
        ) *
            180) /
        Math.PI

        plane.setAttribute(
        'transform',
        `translate(${point.x} ${point.y}) rotate(${angle + 45})`,
        )
    }

    // Position the airplane at the starting point while hidden.
    gsap.set(plane, { visibility: 'hidden' })
    positionPlane()

    const timeline = gsap.timeline()

    // Reveal the airplane when the route animation starts.
    timeline.set(plane, { visibility: 'visible' }, 3)

    timeline.to(
        progress,
        {
            value: 1,
            duration: 3,
            ease: 'power1.inOut',
            onUpdate: positionPlane,
        },
        3,
    )

    timeline.set(plane, {
    visibility: 'hidden',
    })

    timeline.to(
        destinationMarkerRef.current,
        {
            scale: 1.8,
            transformOrigin: 'center center',
            duration: 0.35,
            repeat: 1,
            yoyo: true,
            ease: 'power2.inOut',
        },
    )

    timeline.to(destinationLabelRef.current, {
        opacity: 1,
        duration: 0.8,
        ease: 'power2.out',
    })

    return () => {
        timeline.kill()
    }
    }, [routePath])

  return (
    <div className="w-full">
      {!indiaStates ? (
        <p className="py-12 text-sm text-[#827e70]">Loading map...</p>
      ) : (
        <svg
          ref={svgRef}
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          role="img"
          aria-label={`Journey from ${startLocation.name} to ${destination.name}`}
          className="h-auto max-h-[70vh] w-full"
        >
          {/* India state boundaries */}
          {states.map((state) => (
            <path
              key={state.id}
              d={state.path}
              fill="#e9e6da"
              stroke="#a9a493"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
          ))}

          {/* Journey route */}
          {routePath && (
            <path
              ref={routeRef}
              d={routePath}
              fill="none"
              stroke="#ad735e"
              strokeWidth="3"
              strokeLinecap="round"
            />
          )}
          {/* Location markers */}
          {markers.map((marker) => (
            <circle
                key={marker.id}
                ref={
                marker.id === destination.id
                    ? destinationMarkerRef
                    : null
                }
                cx={marker.x}
                cy={marker.y}
                r="7"
                fill="#ad735e"
                stroke="#f7f4ec"
                strokeWidth="3"
            />
          ))}

            {/* Starting location name */}
            {startMarker && (
            <text
                x={startMarker.x + 18}
                y={startMarker.y + 5}
                textAnchor="start"
                fill="#5B5145"
                fontSize="15"
                fontFamily="Georgia, serif"
                fontWeight="600"
            >
                {startLocation.name}
            </text>
            )}

            {/* Destination name */}
            {destinationMarker && (
            <text
                ref={destinationLabelRef}
                x={destinationMarker.x + 18}
                y={destinationMarker.y + 5}
                textAnchor="start"
                fill="#292820"
                fontSize="15"
                fontFamily="Georgia, serif"
                opacity="0"
                fontWeight="600"
            >
                {destination.name}
            </text>
            )}

          {/* Airplane */}
          {routePath && (
            <g ref={planeRef} visibility="hidden">
                <g transform="translate(-12 -12) scale(1.4)">
                <path
                    d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.3-.1-.7 0-.9.3l-.3.5c-.2.3-.1.8.3 1.3L9 12l-2 3H4l-1 1 3 2 3 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2Z"
                    fill="#ad735e"
                    stroke="#f7f4ec"
                    strokeWidth="0.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                </g>
            </g>
          )}

        </svg>
      )}
    </div>
  )
}

export default JourneyRouteMap
