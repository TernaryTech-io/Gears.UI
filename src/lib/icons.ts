/// <reference path="./icon-nodes.d.ts" />
// Tabler icons by name, for names that come from data (a page's or an app's saved icons, a `nav`
// array). They're drawn from @tabler/icons' data: every outline icon in one file (about 270 KB
// gzipped), and every filled one in another (140 KB), each loaded the first time an icon of its kind
// is shown, then kept. The data has Tabler's old names too (box-seam, now package), so saved names
// keep working. Components with a fixed icon import it instead: `import { IconPlus } from '@tabler/icons-vue'`.

export type IconNode = [tag: string, attributes: Record<string, string>][]
export interface IconData { kind: 'outline' | 'filled'; node: IconNode }

type Nodes = Record<string, IconNode>
let outline: Nodes | undefined
let filled: Nodes | undefined
let outlineLoading: Promise<Nodes> | undefined
let filledLoading: Promise<Nodes> | undefined

const isFilled = (name: string) => name.endsWith('-filled')

function find(name: string): IconData | undefined {
  if (isFilled(name)) {
    const node = filled?.[name.slice(0, -'-filled'.length)]
    return node && { kind: 'filled', node }
  }
  const node = outline?.[name]
  return node && { kind: 'outline', node }
}

/** The icon's drawing, if its data has been loaded already. */
export const loadedIcon = (name: string) => find(name)

/** Loads the icon's drawing; undefined for a name Tabler doesn't have. */
export async function loadIcon(name: string): Promise<IconData | undefined> {
  if (isFilled(name)) {
    filled ??= await (filledLoading ??= import('@tabler/icons/tabler-nodes-filled.json').then(m => m.default))
  } else {
    outline ??= await (outlineLoading ??= import('@tabler/icons/tabler-nodes-outline.json').then(m => m.default))
  }
  return find(name)
}

/** Whether Tabler has an icon of this name (or an old name for one). Loads the data. */
export const isIconName = async (name: string) => !!await loadIcon(name)
