export type ScreenRect = { left: number; top: number; width: number; height: number }
export type Viewport = { width: number; height: number }
function roomOpening(room: ScreenRect, width: number, height: number) {
  const x = Math.max(0, Math.min(width, room.left))
  const y = Math.max(0, Math.min(height, room.top))
  const right = Math.max(x, Math.min(width, room.left + room.width))
  const bottom = Math.max(y, Math.min(height, room.top + room.height))
  return `M${x} ${y}H${right}V${bottom}H${x}Z`
}
export function projectShade(rooms: ScreenRect[], width: number, height: number) {
  return [`M0 0H${width}V${height}H0Z`, ...rooms.map(room => roomOpening(room, width, height))].join(' ')
}
export function projectRoomPan(room: ScreenRect, width: number) {
  if (width > 1000 || (room.left >= 16 && room.left + room.width <= width - 16)) return 0
  return room.left + room.width / 2 - width / 2
}

export type LightConnection = {
  axis: 'horizontal' | 'vertical'
  source: { x: number; y: number }
  edge: { x: number; y: number }
  reflection: { x: number; y: number; radius: number }
  strength: number
}

/** One short, rounded spill between the actual window and its receiving edge. */
export function projectLightLink(room: ScreenRect, panel: ScreenRect, viewport: Viewport, expanded: boolean): LightConnection | null {
  if (room.width <= 0 || room.height <= 0 || panel.width <= 0 || panel.height <= 0) return null
  const right = room.left + room.width, bottom = room.top + room.height
  if (expanded || right <= 0 || room.left >= viewport.width || bottom <= 0 || room.top >= viewport.height) return null
  const panelRight = panel.left + panel.width
  if (viewport.width > 1000) {
    const towardsRight = right <= panel.left
    const towardsLeft = panelRight <= room.left
    if (!towardsRight && !towardsLeft) return null
    const sx = towardsRight ? right : room.left, ex = towardsRight ? panel.left : panelRight
    const gap = Math.abs(ex - sx)
    if (gap < 8) return null
    // Keep the source at the window center and the whole reflection on the panel.
    const desiredRadius = Math.min(48, room.height * .42, panel.height * .2)
    const sy = room.top + room.height / 2
    const edgeInset = 8 + desiredRadius * 1.2
    const ey = Math.max(panel.top + edgeInset, Math.min(panel.top + panel.height - edgeInset, sy))
    const receivingRadius = Math.min(desiredRadius,
      (ey - panel.top - 8) / 1.2,
      (panel.top + panel.height - ey - 8) / 1.2)
    return {
      axis: 'horizontal', source: { x: sx, y: sy }, edge: { x: ex, y: ey },
      reflection: { x: towardsRight ? 0 : panel.width, y: ey - panel.top, radius: receivingRadius },
      strength: Math.min(1, (gap - 8) / 16),
    }
  }
  const gap = panel.top - bottom
  if (gap < 0) return null
  const x = Math.max(panel.left + 40, Math.min(panelRight - 40, room.left + room.width / 2))
  if (x < room.left || x > right) return null
  const r = Math.min(72, room.width * .33)
  return {
    axis: 'vertical', source: { x, y: bottom }, edge: { x, y: panel.top },
    reflection: { x: x - panel.left, y: 0, radius: r }, strength: .85,
  }
}

/** Translate the existing world at its current scale into the upper 28% context. */
export function projectRoomFrame(world: ScreenRect, room: ScreenRect, viewport: Viewport) {
  if (viewport.width > 1000) return { x: 0, y: 0, contextHeight: viewport.height }
  const contextHeight = viewport.height * .28
  const roomCenterInWorld = room.left + room.width / 2 - world.left
  const worldLeft = Math.max(Math.min(0, viewport.width - world.width), Math.min(0, viewport.width / 2 - roomCenterInWorld))
  const worldTop = Math.min(0, world.top + contextHeight / 2 - room.top - room.height / 2)
  return { x: worldLeft - world.left, y: worldTop - world.top, contextHeight }
}
