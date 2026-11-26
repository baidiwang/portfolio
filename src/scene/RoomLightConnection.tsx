import { useId } from 'react'
import type { LightConnection, ScreenRect, Viewport } from './projectViewerGeometry'
import { projectShade } from './projectViewerGeometry'
export type RoomLightState = { geometry: LightConnection | null; visible: boolean }

export function RoomLightSpill({ light, room, viewport }: { light: RoomLightState; room: ScreenRect; viewport: Viewport }) {
  const id = useId().replaceAll(':',''), geometry = light.geometry
  const horizontal = geometry?.axis === 'horizontal'
  const distance = geometry ? Math.hypot(geometry.edge.x-geometry.source.x, geometry.edge.y-geometry.source.y) : 0
  // Distant windows soften gradually; never remove the receiving reflection.
  const feather = horizontal ? Math.min(18, 4+Math.max(0,distance-200)/22) : 4
  const spillPower = horizontal && distance > 220 ? 220/distance : 1
  return <svg className="scene-room-spill" viewBox={`0 0 ${viewport.width} ${viewport.height}`} aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={`${id}-pigment`} gradientUnits="userSpaceOnUse" x1={geometry?.source.x} y1={geometry?.source.y} x2={geometry?.edge.x} y2={geometry?.edge.y}>
        <stop stopColor="#ffe3a8" stopOpacity=".68" />
        <stop offset=".4" stopColor="#ffe2a9" stopOpacity=".55" />
        <stop offset="1" stopColor="#ffe4b2" stopOpacity=".42" />
      </linearGradient>
      <linearGradient id={`${id}-falloff`} x1="0" y1="0" x2={horizontal ? '0' : '1'} y2={horizontal ? '1' : '0'}>
        <stop stopColor="white" stopOpacity="0" /><stop offset=".2" stopColor="white" stopOpacity=".6" />
        <stop offset=".5" stopColor="white" /><stop offset=".8" stopColor="white" stopOpacity=".55" /><stop offset="1" stopColor="white" stopOpacity="0" />
      </linearGradient>
      <mask id={`${id}-softness`} maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill={`url(#${id}-falloff)`} /></mask>
      <filter id={`${id}-feather`} x="-25%" y="-40%" width="150%" height="180%" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={feather} /></filter>
      <clipPath id={`${id}-outside-room`}><path d={projectShade(room,viewport.width,viewport.height)} clipRule="evenodd" /></clipPath>
    </defs>
    <g clipPath={`url(#${id}-outside-room)`}><g className="scene-room-light" style={{ opacity: light.visible ? (geometry?.strength ?? 0) * spillPower : 0 }}>
      <path d={geometry?.path ?? ''} fill={`url(#${id}-pigment)`} filter={`url(#${id}-feather)`} mask={`url(#${id}-softness)`} />
    </g></g>
  </svg>
}

export function PanelReflectedLight({ light, panel }: { light: RoomLightState; panel: ScreenRect }) {
  const id = useId().replaceAll(':',''), geometry = light.geometry
  const horizontal = geometry?.axis === 'horizontal'
  const reflection = geometry?.reflection
  const inward = reflection?.x === 0 ? 1 : -1
  return <svg className="scene-panel-reflection" viewBox={`0 0 ${panel.width || 1} ${panel.height || 1}`} aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id={`${id}-surface`}>
        <stop stopColor="#ffe4b4" stopOpacity=".56" /><stop offset=".4" stopColor="#ffe2ac" stopOpacity=".32" />
        <stop offset=".75" stopColor="#ffe4b4" stopOpacity=".08" /><stop offset="1" stopColor="#ffe4b4" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${id}-edge`} x1="0" y1="0" x2={horizontal ? '0' : '1'} y2={horizontal ? '1' : '0'}>
        <stop stopColor="#fff0cf" stopOpacity="0" /><stop offset=".35" stopColor="#fff0cf" stopOpacity=".65" />
        <stop offset=".5" stopColor="#fff0cf" stopOpacity=".8" /><stop offset=".65" stopColor="#fff0cf" stopOpacity=".6" /><stop offset="1" stopColor="#fff0cf" stopOpacity="0" />
      </linearGradient>
      <filter id={`${id}-soft-edge`} x="-150%" y="-20%" width="400%" height="140%" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation="1.25" /></filter>
    </defs>
    {geometry && reflection && <g className="scene-room-light" style={{ opacity: light.visible ? geometry.strength : 0 }}>
      <ellipse cx={reflection.x} cy={reflection.y} rx={horizontal ? 78 : reflection.radius * 1.2} ry={horizontal ? reflection.radius * 1.2 : 68} fill={`url(#${id}-surface)`} />
      {horizontal ? <path
        d={`M${reflection.x+inward*1.8} ${reflection.y-reflection.radius*.78} Q${reflection.x+inward*5.5} ${reflection.y} ${reflection.x+inward*1.8} ${reflection.y+reflection.radius*.78}`}
        fill="none" stroke={`url(#${id}-edge)`} strokeWidth="3.5" strokeLinecap="round" filter={`url(#${id}-soft-edge)`} />
        : <rect x={reflection.x-reflection.radius} y="0" width={reflection.radius*2} height="2.5" fill={`url(#${id}-edge)`} />}
    </g>}
  </svg>
}
