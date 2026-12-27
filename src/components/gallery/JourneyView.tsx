
import type { Trip } from '../../types/trip'
import { locations } from '../../data/locations'

interface JourneyViewProps {
  trip: Trip
  onBack: () => void
}

function JourneyView({ trip, onBack }: JourneyViewProps) {
  const startLocation = locations.find(
    (location) => location.id === trip.startLocationId,
  )

  const tripLocations = trip.locationIds
    .map((id) => locations.find((location) => location.id === id))
    .filter((location) => location !== undefined)

  return (
    <main className="min-h-screen bg-[#f7f4ec] px-8 py-8 text-[#292820]">
      <button
        type="button"
        onClick={onBack}
        className="text-sm tracking-wide text-[#827e70] transition-colors hover:text-[#292820]"
      >
        ← Back to map
      </button>

      <section className="mx-auto max-w-4xl py-24 text-center">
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

                    <h2 className="mt-3 font-serif text-4xl text-[#292820]">
                        {tripLocations[0]?.name ?? 'Your destination'}
                    </h2>
                </div>
            </div>
        </div>

        <div className="mx-auto mt-16 max-w-md text-left">
          <p className="mb-6 text-xs tracking-widest text-[#9a927f]">
            THE JOURNEY
          </p>

          <div className="border-l border-[#c9bfb0] pl-6">
            <div className="relative mb-10">
                <span className="absolute -left-[31px] top-1 h-3 w-3 rounded-full border-2 border-[#ad735e] bg-[#f7f4ec]" />

                <p className="text-xs tracking-wider text-[#9a927f]">
                STARTING POINT
                </p>
                <h2 className="mt-1 font-serif text-2xl">
                {startLocation?.name ?? 'Unknown location'}
                </h2>
            </div>

            {tripLocations.map((location, index) => (
                <div key={location.id} className="relative mb-10">
                <span className="absolute -left-[31px] top-1 h-3 w-3 rounded-full border-2 border-[#ad735e] bg-[#f7f4ec]" />

                <p className="text-xs tracking-wider text-[#9a927f]">
                    DESTINATION {index + 1}
                </p>
                <h2 className="mt-1 font-serif text-2xl">
                    {location.name}
                </h2>
                </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

export default JourneyView
