export type ScreenRect = { left: number; top: number; width: number; height: number }
export type Viewport = { width: number; height: number }
export function projectShade(room: ScreenRect, width: number, height: number) {
  const x = Math.max(0, Math.min(width, room.left))
  const y = Math.max(0, Math.min(height, room.top))
  const right = Math.max(x, Math.min(width, room.left + room.width))
  const bottom = Math.max(y, Math.min(height, room.top + room.height))
  return `M0 0H${width}V${height}H0Z M${x} ${y}H${right}V${bottom}H${x}Z`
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
  path: string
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
    // Use the visible overlap, not a room-centre projection that can land
    // above the card. Leave the whole receiving patch inside its flat surface.
    const desiredRadius = Math.min(48, room.height * .42, panel.height * .2)
    const portInset = Math.min(28, room.height * .24)
    const minY = Math.max(room.top + portInset, panel.top + 8 + desiredRadius * 1.2)
    const maxY = Math.min(bottom - portInset, panel.top + panel.height - 8 - desiredRadius * 1.2)
    const roomCenter = room.top + room.height / 2
    const sharedY = minY <= maxY ? Math.max(minY, Math.min(maxY, roomCenter)) : null
    const sy = sharedY ?? Math.max(room.top + portInset, Math.min(bottom - portInset, panel.top + 8 + desiredRadius * 1.2))
    const ey = sharedY ?? Math.max(panel.top + 8 + desiredRadius * 1.2, Math.min(panel.top + panel.height - 8 - desiredRadius * 1.2, sy))
    const receivingRadius = Math.min(desiredRadius,
      (ey - panel.top - 8) / 1.2,
      (panel.top + panel.height - ey - 8) / 1.2)
    const sourceRadius = Math.min(38, room.height * .22, sy - room.top - 5, bottom - sy - 5)
    const direction = towardsRight ? 1 : -1
    // Both ends overlap their real surfaces; room clipping preserves the
    // original interior while removing the detached, flat-ended band.
    const start = sx - direction * 14, end = ex + direction * 28
    const path = `M${start} ${sy-sourceRadius*.76} C${sx+direction*gap*.18} ${sy-sourceRadius*1.08} ${ex-direction*gap*.28} ${ey-receivingRadius*.92} ${end} ${ey-receivingRadius*.68} Q${end+direction*12} ${ey} ${end} ${ey+receivingRadius*.72} C${ex-direction*gap*.3} ${ey+receivingRadius*1.1} ${sx+direction*gap*.22} ${sy+sourceRadius*.9} ${start} ${sy+sourceRadius*.8} Q${start-direction*10} ${sy} ${start} ${sy-sourceRadius*.76}Z`
    return {
      axis: 'horizontal', source: { x: sx, y: sy }, edge: { x: ex, y: ey },
      reflection: { x: towardsRight ? 0 : panel.width, y: ey - panel.top, radius: receivingRadius },
      strength: Math.min(1, (gap - 8) / 16), path,
    }
  }
  const gap = panel.top - bottom
  if (gap < 8 || gap > 130) return null
  const x = Math.max(panel.left + 40, Math.min(panelRight - 40, room.left + room.width / 2))
  if (x < room.left || x > right) return null
  const r = Math.min(58, room.width * .25), my = (bottom + panel.top) / 2
  return {
    axis: 'vertical', source: { x, y: bottom }, edge: { x, y: panel.top },
    reflection: { x: x - panel.left, y: 0, radius: r }, strength: Math.min(.45,(gap-8)/24),
    path: `M${x-r} ${bottom} C${x-r} ${my} ${x-r*.85} ${my} ${x-r*.85} ${panel.top} L${x+r*.85} ${panel.top} C${x+r*.85} ${my} ${x+r} ${my} ${x+r} ${bottom}Z`,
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
