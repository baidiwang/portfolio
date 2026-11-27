import { useId } from 'react'
import type { LightConnection, ScreenRect, Viewport } from './projectViewerGeometry'
import { projectShade } from './projectViewerGeometry'

export type RoomLightState = { geometry: LightConnection | null; visible: boolean }

export function RoomShade({ light, room, viewport }: { light: RoomLightState; room: ScreenRect; viewport: Viewport }) {
  const id = useId().replaceAll(':', '')
  const link = light.geometry
  const desktop = viewport.width > 1000 && link?.axis === 'horizontal'
  const distance = desktop ? Math.abs(link.edge.x - link.source.x) : 0
  const feather = Math.min(32, Math.max(8, distance / 14))
  const strength = desktop ? link.strength / (1 + (distance / 690) ** 2) : 0
  const opening = projectShade(room, viewport.width, viewport.height)
  // In these local coordinates the window is at x=0 and the panel at x=1.
  // Most of the spill lifts the navy wash, revealing the actual branches and railings.
  const transform = desktop ? `matrix(${link.edge.x - link.source.x} ${link.edge.y - link.source.y} 0 ${room.height * .43} ${link.source.x} ${link.source.y})` : undefined
  return <svg className="scene-viewer-shade" viewBox={`0 0 ${viewport.width} ${viewport.height}`} aria-hidden="true" focusable="false">
    {desktop && <defs>
      <radialGradient id={`${id}-falloff`} gradientUnits="userSpaceOnUse" cx="-.12" cy="-.08" r="1.6">
        <stop stopColor="white" stopOpacity=".92" />
        <stop offset=".32" stopColor="white" stopOpacity=".72" />
        <stop offset=".58" stopColor="white" stopOpacity=".37" />
        <stop offset=".78" stopColor="white" stopOpacity=".14" />
        <stop offset="1" stopColor="white" stopOpacity="0" />
      </radialGradient>
      <mask id={`${id}-field`} maskUnits="userSpaceOnUse" x="-.12" y="-1.9" width="1.35" height="3.9">
        <rect x="-.12" y="-1.9" width="1.35" height="3.9" fill={`url(#${id}-falloff)`} />
      </mask>
      <filter id={`${id}-soften`} x="-40%" y="-60%" width="180%" height="220%" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={feather} /></filter>
      <g id={`${id}-patch`} filter={`url(#${id}-soften)`}>
        <g transform={transform}><path mask={`url(#${id}-field)`} d="M-.12 -.9 C.14 -.94 .32 -.44 .56 -.35 S.92 -.5 1.14 -.3 L1.14 1.22 C.84 1.56 .71 1.3 .47 .9 S.05 .56 -.12 .49 Z" /></g>
      </g>
      <mask id={`${id}-wash`} maskUnits="userSpaceOnUse" x="0" y="0" width={viewport.width} height={viewport.height}>
        <rect width="100%" height="100%" fill="white" /><use href={`#${id}-patch`} fill="black" opacity={.84 * strength} />
      </mask>
      <clipPath id={`${id}-exterior`}><path d={opening} clipRule="evenodd" /></clipPath>
    </defs>}
    <path d={opening} fill="#071329" fillOpacity=".85" fillRule="evenodd" mask={desktop && light.visible ? `url(#${id}-wash)` : undefined} />
    {desktop && light.visible && <g clipPath={`url(#${id}-exterior)`}><use href={`#${id}-patch`} fill="#ffd49c" opacity={.34 * strength} /></g>}
  </svg>
}

export function PanelReflectedLight({ light, panel }: { light: RoomLightState; panel: ScreenRect }) {
  const id = useId().replaceAll(':', '')
  const link = light.geometry
  const horizontal = link?.axis === 'horizontal'
  const r = link?.reflection
  return <svg className="scene-panel-reflection" viewBox={`0 0 ${panel.width || 1} ${panel.height || 1}`} aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id={`${id}-surface`}>
        <stop stopColor="#ffdda4" stopOpacity=".35" /><stop offset=".45" stopColor="#ffe0ad" stopOpacity=".14" /><stop offset="1" stopColor="#ffe0ad" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-rim`}><stop stopColor="#ffe4b7" stopOpacity=".72" /><stop offset="1" stopColor="#ffe4b7" stopOpacity="0" /></radialGradient>
    </defs>
    {r && link && <g className="scene-room-light" style={{ opacity: light.visible ? link.strength : 0 }}>
      <ellipse cx={r.x} cy={r.y} rx={horizontal ? 24 : r.radius} ry={horizontal ? r.radius : 9} fill={`url(#${id}-surface)`} />
      <ellipse cx={r.x} cy={r.y} rx={horizontal ? 2.7 : r.radius * .86} ry={horizontal ? r.radius * .82 : 2.4} fill={`url(#${id}-rim)`} />
    </g>}
  </svg>
}
