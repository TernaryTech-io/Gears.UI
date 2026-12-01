<script setup lang="ts">
// The sidebar's links. An item with children is an accordion group, open at first when it holds
// the current page or says `defaultOpen`. In a folded sidebar a group opens as a flyout instead,
// and closes when a page is chosen.
// `overflow` (a top bar): the links that fit in one line show, and the rest are under More, a
// menu at the end (a group's pages there under its name). It's worked out from each link's width
// as the bar's width changes; below the bar's breakpoint, where the links fold into the menu
// button's list, they all show.
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import TIcon from './TIcon.vue'
import { toTabler, type NavItem, type Target } from '../types'

const props = defineProps<{ items: NavItem[]; folded?: boolean; overflow?: boolean }>()

const route = useRoute()
const router = useRouter()

function isActive(to: Target | undefined, exact?: boolean) {
  if (!to) return false
  const path = router.resolve(to as never).path
  return exact ? route.path === path : route.path === path || route.path.startsWith(path.replace(/\/$/, '') + '/')
}
const groupActive = (item: NavItem) => item.children?.some(child => isActive(child.to, child.exact)) ?? false

const open = reactive(new Set<string>(props.items.filter(i => i.children && (i.defaultOpen || groupActive(i))).map(i => i.label)))

function toggle(item: NavItem) {
  if (open.has(item.label)) {
    open.delete(item.label)
  } else {
    // A folded sidebar (and a top bar) shows one menu at a time.
    if (props.folded || props.overflow) open.clear()
    moreOpen.value = false
    open.add(item.label)
  }
}

// Going to a page opens its group (the route isn't known yet when the app first renders); in a
// folded sidebar or a top bar it closes the menu instead.
watch(() => route.fullPath, () => {
  moreOpen.value = false
  if (props.folded || props.overflow) open.clear()
  else props.items.filter(groupActive).forEach(i => open.add(i.label))
})
watch(() => props.folded, folded => { if (folded) open.clear() })

// A badge is a label (shown in warning colors) or a label and color.
const badgeLabel = (item: NavItem) => typeof item.badge === 'string' ? item.badge : item.badge?.label
const badgeClass = (item: NavItem) => `badge badge-sm ms-auto bg-${toTabler((typeof item.badge === 'object' && item.badge.color) || 'warning')}-lt`

// ---- More: the links that don't fit ----
const list = ref<HTMLElement>()
const measure = ref<HTMLElement>()
/** How many links show before More; all of them until measured, or without `overflow`. */
const fitting = ref(Number.POSITIVE_INFINITY)
const shown = computed(() => props.items.slice(0, fitting.value))
const rest = computed(() => props.items.slice(fitting.value))
const moreOpen = ref(false)
const moreActive = computed(() => rest.value.some(i => i.children ? groupActive(i) : isActive(i.to, i.exact)))

// The top bar's links are in a row from Bootstrap's navbar-expand-md up.
const wide = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(min-width: 768px)') : null

/** Each link's width (the hidden copy's), then as many as fit with More after them. */
function fit() {
  if (!props.overflow || !wide?.matches || !list.value?.parentElement || !measure.value) {
    fitting.value = Number.POSITIVE_INFINITY
    return
  }
  const space = list.value.parentElement.clientWidth
  const widths = Array.from(measure.value.children).map(li => li.getBoundingClientRect().width)
  const more = widths.pop() ?? 0
  if (widths.reduce((a, b) => a + b, 0) <= space + 0.5) {
    fitting.value = Number.POSITIVE_INFINITY
    return
  }
  let used = more
  let count = 0
  while (count < widths.length && used + widths[count]! <= space + 0.5) used += widths[count++]!
  fitting.value = count
}

let observer: ResizeObserver | null = null
const refit = () => { void nextTick(fit) }
function closeOutside(event: PointerEvent) {
  if (list.value && !list.value.contains(event.target as Node)) {
    moreOpen.value = false
    if (props.overflow) open.clear()
  }
}
onMounted(() => {
  if (!props.overflow) return
  if (typeof ResizeObserver !== 'undefined' && list.value?.parentElement) {
    observer = new ResizeObserver(refit)
    observer.observe(list.value.parentElement)
  }
  wide?.addEventListener('change', refit)
  document.addEventListener('pointerdown', closeOutside)
  // The links' widths change once the font has loaded.
  void document.fonts?.ready.then(refit)
  refit()
})
onBeforeUnmount(() => {
  observer?.disconnect()
  wide?.removeEventListener('change', refit)
  document.removeEventListener('pointerdown', closeOutside)
})
watch(() => [props.items, props.overflow], refit, { deep: true })

function toggleMore() {
  open.clear()
  moreOpen.value = !moreOpen.value
}
</script>

<template>
  <ul ref="list" :class="['navbar-nav', { 't-nav-overflow': overflow }]">
    <template v-for="item in shown" :key="item.label">
      <li v-if="item.children" :class="['nav-item dropdown', { active: groupActive(item) }]">
        <a href="#" :class="['nav-link dropdown-toggle', { show: open.has(item.label) }]" role="button" :aria-expanded="open.has(item.label)"
          :title="folded ? item.label : undefined" @click.prevent="toggle(item)">
          <span v-if="item.icon" class="nav-link-icon"><TIcon :name="item.icon" /></span>
          <span class="nav-link-title">{{ item.label }}</span>
          <span v-if="item.badge" :class="[badgeClass(item), 'me-2']">{{ badgeLabel(item) }}</span>
        </a>
        <div :class="['dropdown-menu', { show: open.has(item.label) }]">
          <RouterLink v-for="child in item.children" :key="child.label" :to="child.to ?? '#'"
            :class="['dropdown-item', { active: isActive(child.to, child.exact) }]">
            <TIcon v-if="child.icon" :name="child.icon" class="me-2" />
            {{ child.label }}
            <span v-if="child.badge" :class="badgeClass(child)">{{ badgeLabel(child) }}</span>
          </RouterLink>
        </div>
      </li>
      <li v-else :class="['nav-item', { active: isActive(item.to, item.exact) }]">
        <RouterLink :to="item.to ?? '#'" :class="['nav-link', { active: isActive(item.to, item.exact) }]" :title="folded ? item.label : undefined">
          <span v-if="item.icon" class="nav-link-icon"><TIcon :name="item.icon" /></span>
          <span class="nav-link-title">{{ item.label }}</span>
          <span v-if="item.badge" :class="badgeClass(item)">{{ badgeLabel(item) }}</span>
        </RouterLink>
      </li>
    </template>
    <li v-if="rest.length" :class="['nav-item dropdown t-nav-more', { active: moreActive }]">
      <a href="#" :class="['nav-link dropdown-toggle', { show: moreOpen, active: moreActive }]" role="button" :aria-expanded="moreOpen"
        @click.prevent="toggleMore">
        <span class="nav-link-icon"><TIcon name="dots" /></span>
        <span class="nav-link-title">More</span>
      </a>
      <div :class="['dropdown-menu t-nav-more-menu', { show: moreOpen }]">
        <template v-for="item in rest" :key="item.label">
          <template v-if="item.children">
            <h6 class="dropdown-header">{{ item.label }}</h6>
            <RouterLink v-for="child in item.children" :key="child.label" :to="child.to ?? '#'"
              :class="['dropdown-item', { active: isActive(child.to, child.exact) }]">
              <TIcon v-if="child.icon" :name="child.icon" class="me-2" />
              {{ child.label }}
              <span v-if="child.badge" :class="badgeClass(child)">{{ badgeLabel(child) }}</span>
            </RouterLink>
          </template>
          <RouterLink v-else :to="item.to ?? '#'" :class="['dropdown-item', { active: isActive(item.to, item.exact) }]">
            <TIcon v-if="item.icon" :name="item.icon" class="me-2" />
            {{ item.label }}
            <span v-if="item.badge" :class="badgeClass(item)">{{ badgeLabel(item) }}</span>
          </RouterLink>
        </template>
      </div>
    </li>
    <!-- Every link (and More) as it would show, out of sight: what fit() measures. -->
    <li v-if="overflow" aria-hidden="true" class="t-nav-measure-holder">
      <ul ref="measure" class="navbar-nav t-nav-overflow t-nav-measure">
        <li v-for="item in items" :key="item.label" :class="['nav-item', { dropdown: item.children }]">
          <span :class="['nav-link', { 'dropdown-toggle': item.children }]">
            <span v-if="item.icon" class="nav-link-icon"><TIcon :name="item.icon" /></span>
            <span class="nav-link-title">{{ item.label }}</span>
            <span v-if="item.badge" :class="badgeClass(item)">{{ badgeLabel(item) }}</span>
          </span>
        </li>
        <li class="nav-item dropdown">
          <span class="nav-link dropdown-toggle"><span class="nav-link-icon"><TIcon name="dots" /></span><span class="nav-link-title">More</span></span>
        </li>
      </ul>
    </li>
  </ul>
</template>

<style scoped>
/* One line of links: each its own width, so what fits can be worked out. */
.t-nav-overflow { min-width: 0; flex-wrap: nowrap; }
.t-nav-overflow .nav-link { white-space: nowrap; }
.t-nav-measure-holder { position: absolute; width: 0; height: 0; overflow: hidden; visibility: hidden; pointer-events: none; }
.t-nav-measure { position: absolute; top: 0; left: 0; display: flex; flex-direction: row; width: max-content; }
/* A group's menu and More's open under their link (Bootstrap only places the menus it opens);
   More's kept to the bar's end. */
.t-nav-overflow > .dropdown > .dropdown-menu { top: 100%; left: 0; margin-top: 0.125rem; }
.t-nav-overflow > .t-nav-more > .t-nav-more-menu { left: auto; right: 0; max-height: 70vh; overflow-y: auto; }
</style>
