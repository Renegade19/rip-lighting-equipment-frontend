export const lightingPagesDemo = import.meta.env?.MODE === 'pages'

export function lightingStaticUrl(asset: string) {
  return `${import.meta.env?.BASE_URL ?? '/'}${asset}`
}
