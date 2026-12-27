
import { useState } from 'react'
import IndiaMap from './components/map/IndiaMap'
import JourneyView from './components/gallery/JourneyView'
import type { Trip } from './types/trip'
import JourneyIntro from './components/animations/JourneyIntro'

function App() {
  const [activeTrip, setActiveTrip] = useState<Trip | null>(null)
  const [showIntro, setShowIntro] = useState(false)

  if (activeTrip && showIntro) {
    return (
      <JourneyIntro
        trip={activeTrip}
        onComplete={() => setShowIntro(false)}
      />
    )
  }

  if (activeTrip) {
    return (
      <JourneyView
        trip={activeTrip}
        onBack={() => {
          setActiveTrip(null)
          setShowIntro(false)
        }}
      />
    )
  }

  return (
    <main className="min-h-screen bg-[#f7f4ec] text-[#292820]">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-8 py-6">
        <a href="/" className="font-serif text-xl tracking-wide">
          Our Travel Postcards
        </a>

        <span className="text-sm tracking-wider text-[#827e70]">
          A COLLECTION OF JOURNEYS
        </span>
      </header>

      <section className="mx-auto flex max-w-7xl flex-col items-center px-8 pb-16 pt-20 text-center">
        <p className="mb-5 text-xs tracking-[0.3em] text-[#8b806b]">
          PLACES WE HAVE BEEN
        </p>

        <h1 className="font-serif text-5xl leading-tight tracking-tight md:text-7xl">
          Every journey leaves
          <br />
          a postcard behind.
        </h1>

        <p className="mt-6 max-w-lg text-base leading-7 text-[#827e70]">
          A little collection of places, photographs and memories gathered
          along the way.
        </p>

        <div className="mt-16 w-full max-w-4xl">
          <IndiaMap
            onTripSelect={(trip) => {
              setActiveTrip(trip)
              setShowIntro(true)
            }}
          />
        </div>

        <p className="mt-8 text-xs tracking-widest text-[#9a927f]">
          MORE JOURNEYS TO COME
        </p>
      </section>
    </main>
  )
}

export default App
