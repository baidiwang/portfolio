export type ScreenRect = {
  left: number
  top: number
  width: number
  height: number
}

/** Use only the existing narrow street scroll, including partially clipped rooms. */
export function pocketRoomPan(room: ScreenRect, viewportWidth: number) {
  if (viewportWidth > 1000 || (room.left >= 16 && room.left + room.width <= viewportWidth - 16)) return 0
  return room.left + room.width / 2 - viewportWidth / 2
}

/** One wash with a precise opening onto the live room; no duplicate artwork. */
export function pocketStreetShade(
  room: ScreenRect,
  width: number,
  height: number,
) {
  const x = Math.max(0, Math.min(width, room.left))
  const y = Math.max(0, Math.min(height, room.top))
  const right = Math.max(x, Math.min(width, room.left + room.width))
  const bottom = Math.max(y, Math.min(height, room.top + room.height))
  return `M0 0H${width}V${height}H0Z M${x} ${y}H${right}V${bottom}H${x}Z`
}

/** Reflected light exists only across a short, visible gap, never through a panel. */
export function pocketLightLink(room: ScreenRect, panel: ScreenRect, viewport: { width: number; height: number }, expanded: boolean) {
  const roomRight = room.left + room.width, roomBottom = room.top + room.height
  if (expanded || roomRight <= 0 || room.left >= viewport.width || roomBottom <= 0 || room.top >= viewport.height) return null
  const panelRight = panel.left + panel.width
  const horizontal = viewport.width > 1000
  const gap = horizontal ? room.left - panelRight : panel.top - roomBottom
  const limit = horizontal ? 230 : 120
  if (gap <= 16 || gap >= limit) return null
  const strength = Math.min(1, (gap - 16) / 20, (limit - gap) / 50)
  if (horizontal) {
    const top = Math.max(room.top + room.height * 0.12, panel.top + 14)
    const bottom = Math.min(roomBottom - room.height * 0.1, panel.top + panel.height - 14)
    if (bottom - top < 28) return null
    const center = (top + bottom) / 2, middle = (panelRight + room.left) / 2
    return {
      axis: 'horizontal' as const, strength,
      source: { x: room.left + 2, y: center }, edge: { x: panelRight, y: center },
      reflection: { x: panel.width, y: center - panel.top, radius: Math.min(64, (bottom - top) / 2) },
      path: `M${panelRight - 3} ${center - (bottom - top) * 0.28} C${middle} ${top + 8} ${room.left - 18} ${top} ${room.left + 3} ${top} L${room.left + 3} ${bottom} C${middle + 12} ${bottom - 8} ${middle - 14} ${center + 28} ${panelRight - 3} ${center + (bottom - top) * 0.28}Z`,
    }
  }
  const center = Math.max(panel.left + 48, Math.min(panelRight - 48, room.left + room.width / 2))
  if (center < room.left || center > roomRight) return null
  const half = Math.min(55, room.width * 0.24)
  return {
    axis: 'vertical' as const, strength: strength * 0.6,
    source: { x: center, y: roomBottom - 2 }, edge: { x: center, y: panel.top },
    reflection: { x: center - panel.left, y: 0, radius: half },
    path: `M${center - half} ${roomBottom - 2} Q${center - half * 0.7} ${panel.top - 10} ${center - half * 0.6} ${panel.top + 3} L${center + half * 0.6} ${panel.top + 3} Q${center + half * 0.85} ${roomBottom + 12} ${center + half} ${roomBottom - 2}Z`,
  }
}
