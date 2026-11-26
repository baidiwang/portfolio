import { useId } from 'react'
import type { LightConnection, ScreenRect, Viewport } from './projectViewerGeometry'
import { projectShade } from './projectViewerGeometry'
export type RoomLightState = { geometry: LightConnection | null; visible: boolean }

export function RoomLightSpill({ light, room, viewport }: { light: RoomLightState; room: ScreenRect; viewport: Viewport }) {
  const id = useId().replaceAll(':',''), geometry = light.geometry
  return <svg className="scene-room-spill" viewBox={`0 0 ${viewport.width} ${viewport.height}`} aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={`${id}-pigment`} gradientUnits="userSpaceOnUse" x1={geometry?.source.x} y1={geometry?.source.y} x2={geometry?.edge.x} y2={geometry?.edge.y}>
        <stop stopColor="#ffedc9" stopOpacity=".58" /><stop offset=".5" stopColor="#ffe7ba" stopOpacity=".38" /><stop offset="1" stopColor="#ffe7ba" stopOpacity=".28" />
      </linearGradient>
      <filter id={`${id}-feather`} x="-40%" y="-60%" width="180%" height="220%"><feGaussianBlur stdDeviation="7" /></filter>
      <clipPath id={`${id}-outside-room`}><path d={projectShade(room,viewport.width,viewport.height)} clipRule="evenodd" /></clipPath>
    </defs>
    <g clipPath={`url(#${id}-outside-room)`}><g className="scene-room-light" style={{ opacity: light.visible ? geometry?.strength ?? 0 : 0 }}><path d={geometry?.path ?? ''} fill={`url(#${id}-pigment)`} filter={`url(#${id}-feather)`} /></g></g>
  </svg>
}

export function PanelReflectedLight({ light, panel }: { light: RoomLightState; panel: ScreenRect }) {
  const id = useId().replaceAll(':',''), geometry = light.geometry
  return <svg className="scene-panel-reflection" viewBox={`0 0 ${panel.width || 1} ${panel.height || 1}`} aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id={`${id}-surface`}><stop stopColor="#ffebc2" stopOpacity=".32" /><stop offset=".45" stopColor="#ffe7ba" stopOpacity=".16" /><stop offset="1" stopColor="#ffe7ba" stopOpacity="0" /></radialGradient>
      <linearGradient id={`${id}-edge`} x1="0" y1="0" x2={geometry?.axis === 'horizontal' ? '0' : '1'} y2={geometry?.axis === 'horizontal' ? '1' : '0'}><stop stopColor="#ffe9bf" stopOpacity="0" /><stop offset=".5" stopColor="#ffe9bf" stopOpacity=".82" /><stop offset="1" stopColor="#ffe9bf" stopOpacity="0" /></linearGradient>
      <filter id={`${id}-soft-edge`} x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="1.4" /></filter>
    </defs>
    {geometry && <g className="scene-room-light" style={{ opacity: light.visible ? geometry.strength : 0 }}>
      <ellipse cx={geometry.reflection.x} cy={geometry.reflection.y} rx={geometry.axis === 'horizontal' ? 106 : geometry.reflection.radius * 1.3} ry={geometry.axis === 'horizontal' ? geometry.reflection.radius * 1.3 : 82} fill={`url(#${id}-surface)`} />
      {geometry.axis === 'horizontal' ? <rect x={geometry.reflection.x === 0 ? 0 : panel.width - 1.2} y={geometry.reflection.y - geometry.reflection.radius} width="1.2" height={geometry.reflection.radius * 2} fill={`url(#${id}-edge)`} filter={`url(#${id}-soft-edge)`} /> : <rect x={geometry.reflection.x-geometry.reflection.radius} y="0" width={geometry.reflection.radius*2} height="1.2" fill={`url(#${id}-edge)`} filter={`url(#${id}-soft-edge)`} />}
    </g>}
  </svg>
}
