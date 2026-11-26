// Browser-visible env vars. Bun inlines `process.env.BUN_PUBLIC_*` at bundle time, but
// only for variables that are actually set — an unset one is left as a raw
// `process.env` reference, which throws in the browser (there is no `process`).
// Each read is wrapped so a missing variable becomes `undefined` instead of crashing.
// Every variable must still be written out literally so Bun can inline it.
function read(get: () => string | undefined): string | undefined {
  try {
    return get() || undefined
  } catch {
    return undefined
  }
}

export const env = {
  CLERK_PUBLISHABLE_KEY: read(() => process.env.BUN_PUBLIC_CLERK_PUBLISHABLE_KEY),
  CLOUDINARY_CLOUD_NAME: read(() => process.env.BUN_PUBLIC_CLOUDINARY_CLOUD_NAME),
  TMDB_API_KEY: read(() => process.env.BUN_PUBLIC_TMDB_API_KEY),
}
