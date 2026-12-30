
import { readdir, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))

const photosDirectory = path.join(
  root,
  'public',
  'images',
  'trips',
)

const outputDirectory = path.join(
  root,
  'src',
  'data',
  'private',
)

const outputFile = path.join(
  outputDirectory,
  'photos.generated.ts',
)

const supportedExtensions = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.avif',
  '.gif',
])

async function generatePhotoManifest() {
  const manifest = {}

  try {
    const tripFolders = await readdir(photosDirectory, {
      withFileTypes: true,
    })

    for (const tripFolder of tripFolders) {
      if (!tripFolder.isDirectory()) continue

      const tripId = tripFolder.name
      const tripPath = path.join(photosDirectory, tripId)

      manifest[tripId] = {}

      const locationFolders = await readdir(tripPath, {
        withFileTypes: true,
      })

      for (const locationFolder of locationFolders) {
        if (!locationFolder.isDirectory()) continue

        const locationId = locationFolder.name
        const locationPath = path.join(
          tripPath,
          locationId,
        )

        const files = await readdir(locationPath)

        const imageFiles = files
          .filter((file) =>
            supportedExtensions.has(
              path.extname(file).toLowerCase(),
            ),
          )
          .sort((a, b) =>
            a.localeCompare(b, undefined, {
              numeric: true,
            }),
          )

        manifest[tripId][locationId] = imageFiles.map(
          (file, index) => ({
            id: `${tripId}-${locationId}-${index + 1}`,
            src: `/images/trips/${tripId}/${locationId}/${encodeURIComponent(file)}`,
            alt: `Photograph from ${locationId}`,
            order: index + 1,
          }),
        )
      }
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }

  await mkdir(outputDirectory, { recursive: true })

  const generatedContent = `import type { Photo } from '../../types/photo'

export const photosByTripAndLocation: Record<
  string,
  Record<string, Photo[]>
> = ${JSON.stringify(manifest, null, 2)}
`

  await writeFile(outputFile, generatedContent)

  console.log('Photo manifest generated successfully.')
}

generatePhotoManifest().catch((error) => {
  console.error('Failed to generate photo manifest:', error)
  process.exitCode = 1
})
