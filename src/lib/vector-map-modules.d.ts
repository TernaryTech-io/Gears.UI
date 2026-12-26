// jsvectormap ships no types, and its map file is a plain script. Declared here, so the import
// type-checks in an app whatever its own settings (a `@ts-expect-error` is unused, and so an error,
// where `noImplicitAny` is off).
declare module 'jsvectormap' {
  const jsVectorMap: any
  export default jsVectorMap
}

declare module 'jsvectormap/dist/maps/world.js'
