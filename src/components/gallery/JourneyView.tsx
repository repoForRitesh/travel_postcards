import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import type { Trip } from '../../types/trip'
import { locations } from '../../data/locations'
import PhotoGallery from './PhotoGallery'
import { photosByTripAndLocation } from '../../data/photos'

gsap.registerPlugin(ScrollTrigger)

interface JourneyViewProps {
  trip: Trip
  onBack: () => void
}

function JourneyView({ trip, onBack }: JourneyViewProps) {
  const routeRef = useRef<HTMLDivElement>(null)
  const lineRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  const startLocation = locations.find(
    (location) => location.id === trip.startLocationId,
  )

  const tripLocations = trip.locationIds
    .map((id) => locations.find((location) => location.id === id))
    .filter((location) => location !== undefined)

  useLayoutEffect(() => {
    const route = routeRef.current
    const line = lineRef.current
    const dot = dotRef.current
    const content = contentRef.current

    if (!route || !line || !dot || !content) return

    const markers = Array.from(
      content.querySelectorAll<HTMLButtonElement>('[data-route-marker]'),
    )

    if (markers.length === 0) return

    const updateRoute = () => {
      const routeRect = route.getBoundingClientRect()

      const firstRect = markers[0].getBoundingClientRect()
      const lastRect = markers[markers.length - 1].getBoundingClientRect()

      const firstCenter =
        firstRect.top + firstRect.height / 2 - routeRect.top

      const lastCenter =
        lastRect.top + lastRect.height / 2 - routeRect.top

      gsap.set(line, {
        top: firstCenter,
        height: Math.max(0, lastCenter - firstCenter),
      })
    }

    const updateActiveMarker = () => {
      const routeRect = route.getBoundingClientRect()
      const screenCenter = window.innerHeight / 2

      const activeMarker = markers.reduce((closest, marker) => {
        const closestRect = closest.getBoundingClientRect()
        const markerRect = marker.getBoundingClientRect()

        const closestDistance = Math.abs(
          closestRect.top + closestRect.height / 2 - screenCenter,
        )

        const markerDistance = Math.abs(
          markerRect.top + markerRect.height / 2 - screenCenter,
        )

        return markerDistance < closestDistance ? marker : closest
      })

      const activeRect = activeMarker.getBoundingClientRect()

      const targetY =
        activeRect.top + activeRect.height / 2 - routeRect.top - 6

      gsap.to(dot, {
        y: targetY,
        duration: 0.3,
        ease: 'power2.out',
        overwrite: true,
      })
    }

    const updateAll = () => {
      updateRoute()
      updateActiveMarker()
    }

    updateAll()

    const trigger = ScrollTrigger.create({
      trigger: content,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: updateActiveMarker,
      onRefresh: updateAll,
    })

    const resizeObserver = new ResizeObserver(updateAll)
    resizeObserver.observe(content)

    ScrollTrigger.refresh()

    return () => {
      trigger.kill()
      resizeObserver.disconnect()
      gsap.killTweensOf(dot)
    }
  }, [trip.id])

  const scrollToMarker = (id: string) => {
    document.getElementById(`route-marker-${id}`)?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }

  return (
    <main className="min-h-screen bg-[#f7f4ec] px-5 py-8 text-[#292820] md:px-10 xl:px-16">
      <button
        type="button"
        onClick={onBack}
        className="text-sm tracking-wide text-[#827e70] transition-colors hover:text-[#292820]"
      >
        ← Back to map
      </button>

      {/* Journey heading */}
      <section className="mx-auto max-w-5xl py-24 text-center">
        <p className="text-xs tracking-[0.3em] text-[#8b806b]">
          A JOURNEY THROUGH THE YEARS
        </p>

        <h1 className="mt-6 font-serif text-5xl leading-tight md:text-7xl">
          {trip.title}
        </h1>

        <p className="mt-4 text-sm tracking-widest text-[#827e70]">
          {trip.year}
        </p>

        <div className="mx-auto mt-16 max-w-3xl">
          <div className="flex aspect-[16/9] items-center justify-center bg-[#e9e6da]">
            <div className="text-center">
              <p className="text-xs tracking-[0.3em] text-[#9a927f]">
                FIRST DESTINATION
              </p>

              <h2 className="mt-3 font-serif text-4xl">
                {tripLocations[0]?.name ?? 'Your destination'}
              </h2>
            </div>
          </div>
        </div>
      </section>

      {/* Journey route and galleries */}
      <section className="mx-auto max-w-[1600px] pb-24">
        <p className="mb-12 text-xs tracking-[0.3em] text-[#9a927f]">
          FOLLOW THE JOURNEY
        </p>

        <div ref={contentRef} className="relative">
          {/* Route line and moving dot */}
          <div
            ref={routeRef}
            className="pointer-events-none absolute inset-0 left-0 w-5"
          >
            <div
              ref={lineRef}
              className="absolute left-[5px] w-px bg-[#c9bfb0]"
            />

            <div
              ref={dotRef}
              className="absolute left-0 top-0 z-20 h-3 w-3 rounded-full border-2 border-[#ad735e] bg-[#ad735e] shadow-sm"
            />
          </div>

          {/* Starting point */}
          <div className="grid grid-cols-[130px_minmax(0,1fr)] gap-5 md:grid-cols-[200px_minmax(0,1fr)] md:gap-12">
            <div className="min-h-28 pl-8 pt-1">
              <button
                id="route-marker-start"
                data-route-marker
                type="button"
                onClick={() => scrollToMarker('start')}
                className="text-left font-serif text-xl transition-colors hover:text-[#ad735e] md:text-2xl"
              >
                {startLocation?.name ?? 'Starting point'}
              </button>

              <p className="mt-2 text-[10px] tracking-widest text-[#9a927f]">
                START
              </p>
            </div>

            <div id="journey-start" className="scroll-mt-8">
              <p className="mb-2 text-sm text-[#827e70]">
                Starting point of this journey
              </p>

              {startLocation && (
                <PhotoGallery
                  locationName={startLocation.name}
                  photos={
                    photosByTripAndLocation[trip.id]?.[startLocation.id] ?? []
                  }
                />
              )}
            </div>
          </div>

          {/* Destination rows */}
          {tripLocations.map((location, index) => (
            <div
              key={location.id}
              className="grid grid-cols-[130px_minmax(0,1fr)] gap-5 md:grid-cols-[200px_minmax(0,1fr)] md:gap-12"
            >
              <div className="pl-8 pt-12">
                <button
                  id={`route-marker-${location.id}`}
                  data-route-marker
                  type="button"
                  onClick={() => scrollToMarker(location.id)}
                  className="text-left font-serif text-xl transition-colors hover:text-[#ad735e] md:text-2xl"
                >
                  {location.name}
                </button>

                <p className="mt-2 text-[10px] tracking-widest text-[#9a927f]">
                  DESTINATION {String(index + 1).padStart(2, '0')}
                </p>
              </div>

              <div
                id={`journey-${location.id}`}
                className="scroll-mt-8"
              >
                <PhotoGallery
                  locationName={location.name}
                  photos={
                    photosByTripAndLocation[trip.id]?.[location.id] ?? []
                  }
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}

export default JourneyView
