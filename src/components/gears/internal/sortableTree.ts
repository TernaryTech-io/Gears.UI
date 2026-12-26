// What SortableTree shares with its lists (SortableTreeList), one per level.
import type { InjectionKey, Ref, VNode } from 'vue'

export interface SortableTreeScope<T> { item: T; depth: number; parent: T | null }

export interface SortableTreeContext<T> {
  // The SortableJS group: items move between this tree's lists, and no other's.
  group: string
  handle?: boolean
  disabled?: boolean
  maxDepth: number
  dragging: Ref<boolean>
  keyOf(item: T): string
  childrenOf(item: T): T[]
  move(fromKey: string, oldIndex: number, toKey: string, newIndex: number): void
  render(scope: SortableTreeScope<T>): VNode[] | undefined
}

export const sortableTreeKey: InjectionKey<SortableTreeContext<object>> = Symbol('gears-sortable-tree')
