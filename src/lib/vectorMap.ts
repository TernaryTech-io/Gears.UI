/// <reference path="./vector-map-modules.d.ts" />
// Loads jsvectormap (MIT) and its world map the first time a VectorMap is shown. The map file adds
// itself to the global jsVectorMap, which the library's module sets.
let loading: Promise<any> | null = null

export function loadVectorMap() {
  loading ??= (async () => {
    const { default: jsVectorMap } = await import('jsvectormap')
    await import('jsvectormap/dist/maps/world.js')
    return jsVectorMap
  })()
  return loading
}
