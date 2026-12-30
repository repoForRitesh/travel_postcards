import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { Photo } from '../../types/photo'

interface PhotoGalleryProps {
  locationName: string
  photos: Photo[]
}

function PhotoGallery({ locationName, photos }: PhotoGalleryProps) {
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(
    null,
  )

  const sortedPhotos = [...photos].sort((a, b) => a.order - b.order)

  useEffect(() => {
    if (selectedPhotoIndex === null) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedPhotoIndex(null)
      }

      if (event.key === 'ArrowRight') {
        setSelectedPhotoIndex((current) =>
          current === null ? null : (current + 1) % sortedPhotos.length,
        )
      }

      if (event.key === 'ArrowLeft') {
        setSelectedPhotoIndex((current) =>
          current === null
            ? null
            : (current - 1 + sortedPhotos.length) % sortedPhotos.length,
        )
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [selectedPhotoIndex, sortedPhotos.length])

  const selectedPhoto =
    selectedPhotoIndex !== null
      ? sortedPhotos[selectedPhotoIndex]
      : null

  if (photos.length === 0) {
    return (
      <section className="py-12">
        <h2 className="font-serif text-3xl text-[#292820]">
          {locationName}
        </h2>

        <div className="mt-6 flex aspect-[16/9] items-center justify-center bg-[#e9e6da]">
          <p className="text-sm tracking-wide text-[#9a927f]">
            Photographs coming soon
          </p>
        </div>
      </section>
    )
  }

  return (
    <>
      <section className="py-12">
        <h2 className="mb-6 font-serif text-3xl text-[#292820]">
          {locationName}
        </h2>

        <div className="columns-2 gap-3 sm:columns-3 lg:columns-4 xl:columns-5">
        {sortedPhotos.map((photo, index) => (
            <figure key={photo.id} className="mb-3 break-inside-avoid">
            <button
                type="button"
                onClick={() => setSelectedPhotoIndex(index)}
                className="group block w-full cursor-zoom-in overflow-hidden text-left"
                aria-label={`View photo: ${photo.alt}`}
                >
                <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    className="block h-auto w-full transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
            </button>

            {photo.caption && (
                <figcaption className="mt-3 text-[13px] tracking-wide text-[#827e70]">
                {photo.caption}
                </figcaption>
            )}
            </figure>
        ))}
        </div>

      </section>

      {selectedPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Photo viewer: ${locationName}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#292820]/95 p-6"
        >
          {/* Close button */}
          <button
            type="button"
            onClick={() => setSelectedPhotoIndex(null)}
            aria-label="Close photo viewer"
            className="absolute right-5 top-5 z-20 flex h-14 w-14 items-center justify-center rounded-full text-[#f7f4ec] transition-colors hover:bg-white/10 hover:text-white md:right-8 md:top-8"
            >
            <X size={30} strokeWidth={1.5} />
          </button>

          {/* Previous button */}
          <button
            type="button"
            onClick={() =>
                setSelectedPhotoIndex((current) =>
                current === null
                    ? null
                    : (current - 1 + sortedPhotos.length) % sortedPhotos.length,
                )
            }
            aria-label="Previous photo"
            className="absolute left-3 top-1/2 z-20 flex h-16 w-16 -translate-y-1/2 items-center justify-center rounded-full text-[#f7f4ec] transition-colors hover:bg-white/10 hover:text-white md:left-8"
            >
            <ChevronLeft size={42} strokeWidth={1.5} />
          </button>

          {/* Selected photo */}
          <div className="flex max-h-full w-full max-w-6xl flex-col items-center px-14 md:px-20">
            <img
              src={selectedPhoto.src}
              alt={selectedPhoto.alt}
              className="max-h-[88vh] max-w-[95vw] object-contain"
            />

            {selectedPhoto.caption && (
              <p className="mt-5 text-center text-sm text-[#f7f4ec]">
                {selectedPhoto.caption}
              </p>
            )}

            <p className="mt-3 text-xs tracking-widest text-[#b9b2a4]">
              {selectedPhotoIndex + 1} / {sortedPhotos.length}
            </p>
          </div>

          {/* Next button */}
          <button
            type="button"
            onClick={() =>
                setSelectedPhotoIndex((current) =>
                current === null
                    ? null
                    : (current + 1) % sortedPhotos.length,
                )
            }
            aria-label="Next photo"
            className="absolute right-3 top-1/2 z-20 flex h-16 w-16 -translate-y-1/2 items-center justify-center rounded-full text-[#f7f4ec] transition-colors hover:bg-white/10 hover:text-white md:right-8"
            >
            <ChevronRight size={42} strokeWidth={1.5} />
          </button>
        </div>
      )}
    </>
  )
}

export default PhotoGallery
