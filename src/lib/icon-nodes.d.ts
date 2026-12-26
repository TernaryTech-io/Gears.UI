// The drawing data in @tabler/icons, typed here so apps don't need `resolveJsonModule`.
type TablerIconNodes = Record<string, [tag: string, attributes: Record<string, string>][]>

declare module '@tabler/icons/tabler-nodes-outline.json' {
  const nodes: TablerIconNodes
  export default nodes
}

declare module '@tabler/icons/tabler-nodes-filled.json' {
  const nodes: TablerIconNodes
  export default nodes
}
