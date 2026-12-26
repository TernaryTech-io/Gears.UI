// Which navigation items are the current route's.
import { useRoute, useRouter } from 'vue-router'
import type { NavItem } from '../types'

export function useActiveRoute() {
  const route = useRoute()
  const router = useRouter()

  function isActive(item: NavItem): boolean {
    if (!item.to) return false
    const path = router.resolve(item.to).path
    if (item.exact || path === '/') return route.path === path
    return route.path === path || route.path.startsWith(path.endsWith('/') ? path : `${path}/`)
  }

  /** The item, or one of its children (at any depth), is the current route. */
  const isWithin = (item: NavItem): boolean => isActive(item) || !!item.children?.some(isWithin)

  return { isActive, isWithin }
}
