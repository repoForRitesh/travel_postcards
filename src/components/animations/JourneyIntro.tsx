import type { Trip } from '../../types/trip'
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { locations } from '../../data/locations'
import JourneyRouteMap from './JourneyRouteMap'

interface JourneyIntroProps {
  trip: Trip
  onComplete: () => void
}

function JourneyIntro({ trip, onComplete }: JourneyIntroProps) {
    const contentRef = useRef<HTMLDivElement>(null)

    const startLocation = locations.find(
        (location) => location.id === trip.startLocationId,
    )

    const firstDestination = locations.find(
        (location) => location.id === trip.locationIds[0],
    )

    useEffect(() => {
        const element = contentRef.current

        if (!element) return

        const timeline = gsap.timeline({
        onComplete,
        })

        timeline
        .fromTo(
            element,
            {
            opacity: 0,
            y: 30,
            },
            {
            opacity: 1,
            y: 0,
            duration: 1.2,
            ease: 'power3.out',
            },
        )
        .to({}, { duration: 8 })

        return () => {
        timeline.kill()
        }
    }, [onComplete])

    return (
        <main className="fixed inset-0 z-50 flex min-h-screen items-center justify-center overflow-hidden bg-[#f7f4ec] px-8 py-10 text-[#292820]">
            <div
            ref={contentRef}
            className="mx-auto grid w-full max-w-[1500px] grid-cols-1 items-center gap-8 text-center md:grid-cols-[0.65fr_1.35fr] md:text-left"
            >
            {/* Left: Journey information */}
            <div>
                <p className="text-xs tracking-[0.3em] text-[#8b806b]">
                PREPARING YOUR JOURNEY
                </p>

                <h1 className="mt-4 font-serif text-3xl leading-tight md:text-5xl">
                {trip.title}
                </h1>

                <p className="mt-3 text-sm tracking-widest text-[#827e70]">
                {trip.year}
                </p>

                <div className="mt-12 space-y-8">
                <div>
                    <p className="text-xs tracking-widest text-[#9a927f]">
                    DEPARTING FROM
                    </p>
                    <p className="mt-2 font-serif text-2xl">
                    {startLocation?.name ?? 'Unknown'}
                    </p>
                </div>

                <div className="text-xl text-[#ad735e]">↓</div>

                <div>
                    <p className="text-xs tracking-widest text-[#9a927f]">
                    ARRIVING AT
                    </p>
                    <p className="mt-2 font-serif text-2xl">
                    {firstDestination?.name ?? 'Unknown'}
                    </p>
                </div>
                </div>
            </div>

            {/* Right: India map */}
            {startLocation && firstDestination && (
                <div className="w-full md:scale-110 md:origin-center">
                <JourneyRouteMap
                    startLocation={startLocation}
                    destination={firstDestination}
                />
                </div>
            )}
            </div>
        </main>
    )
}

export default JourneyIntro