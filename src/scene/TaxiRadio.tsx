import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'

type Track = { title: string; artist: string; cover?: string; previewSrc?: string; listenUrl?: string }

export type RadioState = 'idle' | 'loading' | 'playing' | 'error'

function isTrack(value: unknown): value is Track {
  if (!value || typeof value !== 'object') return false
  const item = value as Partial<Track>
  return typeof item.title === 'string' && !!item.title.trim() && typeof item.artist === 'string' && !!item.artist.trim()
    && [item.previewSrc, item.listenUrl, item.cover].every(url => url === undefined || (typeof url === 'string' && /^(https?:\/\/|\/(?!\/))/.test(url)))
    && Boolean(item.previewSrc || item.listenUrl)
}

export function TaxiRadio({ taxi, onClose, state, onStateChange }: {
  taxi: RefObject<HTMLButtonElement | null>
  onClose: (restoreFocus: boolean) => void
  state: RadioState
  onStateChange: (value: RadioState) => void
}) {
  const panel = useRef<HTMLElement>(null)
  const player = useRef<HTMLAudioElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const [tracks, setTracks] = useState<Track[] | null>(null)
  const [current, setCurrent] = useState<number | null>(null)
  const [error, setError] = useState('')
  const request = useRef(0)
  useEffect(() => {
    const controller = new AbortController()
    fetch('/music.json', { signal: controller.signal }).then(async response => {
      if (!response.ok) throw Error()
      const data: unknown = await response.json()
      if (!Array.isArray(data)) throw Error()
      setTracks(data.filter(isTrack))
    }).catch(() => { if (!controller.signal.aborted) setError('The playlist could not load.') })
    return () => controller.abort()
  }, [])
  useEffect(() => {
    const el = player.current!
    const hidden = () => { if (document.hidden) el.pause() }
    document.addEventListener('visibilitychange', hidden)
    return () => {
      document.removeEventListener('visibilitychange', hidden)
      el.pause()
      onStateChange('idle')
    }
  }, [onStateChange])
  useLayoutEffect(() => {
    const box = panel.current!, cab = taxi.current!
    const street = cab.closest<HTMLElement>('.neighborhood')!
    const intro = street.querySelector<HTMLElement>('.home-intro')!
    const topFloor = street.querySelector<HTMLElement>('.room-visual')!
    const camera = street.querySelector<HTMLElement>('.mobile-camera')!
    const footer = street.querySelector<HTMLElement>('.scene-footer')!
    const visible = window.visualViewport
    const position = () => {
      const cabRect = cab.getBoundingClientRect()
      const roof = cabRect.top
      const center = cabRect.left + cabRect.width / 2
      if (innerWidth <= 1000) {
        const gutter = 8
        const style = getComputedStyle(box)
        const inset = (edge: string) => parseFloat(style.getPropertyValue(`--radio-safe-${edge}`)) || 0
        const viewLeft = visible?.offsetLeft ?? 0
        const viewTop = visible?.offsetTop ?? 0
        const leftLimit = viewLeft + inset('left') + gutter
        const rightLimit = viewLeft + (visible?.width ?? innerWidth) - inset('right') - gutter
        const dock = camera.offsetHeight ? camera : footer
        const bottomLimit = Math.min(viewTop + (visible?.height ?? innerHeight) - inset('bottom'), dock.getBoundingClientRect().top) - gutter
        const topLimit = Math.max(viewTop + inset('top'), intro.getBoundingClientRect().bottom) + gutter
        const sign = cab.querySelector('.radio-bars')!.getBoundingClientRect()
        const aboveEnd = Math.min(sign.top - gutter, bottomLimit)
        const belowStart = Math.max(cabRect.bottom + gutter, topLimit)
        const list = box.querySelector('ul')
        const row = list?.firstElementChild as HTMLElement | null
        const oneTrack = box.offsetHeight - (list?.offsetHeight ?? 0) + (row?.offsetHeight ?? 0)
        const roomBottom = topFloor.getBoundingClientRect().bottom + gutter
        // Leave the top floor in view whenever the header and a complete track
        // still fit. Additional tracks scroll inside the playlist.
        const aboveStart = aboveEnd - roomBottom >= oneTrack ? Math.max(topLimit, roomBottom) : topLimit
        let placement = 'up'
        let start = aboveStart
        let end = aboveEnd
        if (bottomLimit - belowStart > end - start) {
          placement = 'down'
          start = belowStart
          end = bottomLimit
        }
        if (end - start < oneTrack) {
          placement = 'dock'
          start = topLimit
          end = bottomLimit
        }
        box.style.setProperty('--radio-available-height', `${Math.max(0, end - start)}px`)
        box.style.setProperty('--radio-available-width', `${Math.max(0, rightLimit - leftLimit)}px`)
        const left = Math.max(leftLimit, Math.min(center - box.offsetWidth / 2, rightLimit - box.offsetWidth))
        box.dataset.placement = placement
        box.style.left = `${left}px`
        box.style.top = `${placement === 'down' ? start : end - box.offsetHeight}px`
        box.style.setProperty('--radio-pin', `${Math.max(14, Math.min(box.offsetWidth - 14, center - left))}px`)
        return
      }
      const width = box.offsetWidth, height = box.offsetHeight
      const clampX = (x: number) => Math.max(8, Math.min(innerWidth - width - 8, x))
      let left = clampX(center - width / 2)
      let top = roof - 10 - height
      const rooms = Array.from(street.querySelectorAll('.room-visual'), room => room.getBoundingClientRect())
      const overlaps = (x: number, y: number) => rooms.some(room =>
        x < room.right + 2 && x + width > room.left - 2 &&
        y < room.bottom + 2 && y + height > room.top - 2)
      let direction = 'up'
      if (overlaps(left, top)) {
        // Try beside the cab first, then an open gap between the facades.
        const sideTop = Math.min(innerHeight - 10 - height, roof - height * .72)
        const options = [
          { x: cabRect.left - width - 8, y: sideTop, side: 'left' },
          { x: cabRect.right + 8, y: sideTop, side: 'right' },
          ...rooms.flatMap(room => [room.left - width - 4, room.right + 4]).map(x => ({ x, y: top, side: 'up' })),
        ].filter(option => option.x >= 8 && option.x + width <= innerWidth - 8 && !overlaps(option.x, option.y))
        options.sort((a,b) => Math.abs(a.x-left) - Math.abs(b.x-left))
        const best = options[0]
        if (best) { left = best.x; top = best.y; direction = best.side }
      }
      box.dataset.placement = direction
      box.style.left = `${left}px`
      box.style.top = `${Math.max(8, Math.min(innerHeight - 8 - height, top))}px`
      box.style.setProperty('--radio-pin', `${Math.max(14, Math.min(width - 14, center - left))}px`)
      box.style.setProperty('--radio-side-pin', `${Math.max(10, Math.min(height - 10, roof - top))}px`)
    }
    const observer = new ResizeObserver(position)
    for (const element of [box, cab, intro, camera, footer]) observer.observe(element)
    window.addEventListener('resize', position)
    window.addEventListener('scroll', position, true)
    visible?.addEventListener('resize', position)
    visible?.addEventListener('scroll', position)
    position()
    close.current!.focus({ preventScroll: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', position)
      window.removeEventListener('scroll', position, true)
      visible?.removeEventListener('resize', position)
      visible?.removeEventListener('scroll', position)
    }
  }, [taxi])
  useEffect(() => {
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.preventDefault(); onClose(true) } }
    const outside = (event: MouseEvent) => {
      const inside = event.composedPath().some(node =>
        node === panel.current || (node instanceof Element && node.matches('[data-radio-trigger], .scene-footer')))
      if (!inside) {
        // Let intentional navigation keep focus. A tap on the street dismisses
        // the phone player in the same way as its Close button.
        const destination = event.target instanceof Element && event.target.closest('button, a[href], input, [tabindex]')
        onClose(innerWidth <= 1000 && !destination)
      }
    }
    document.addEventListener('keydown', escape)
    document.addEventListener('click', outside)
    return () => { document.removeEventListener('keydown', escape); document.removeEventListener('click', outside) }
  }, [onClose])
  const toggle = async (track: Track, index: number) => {
    const audio = player.current!
    if (!track.previewSrc) return
    const attempt = ++request.current
    if (current === index && !audio.paused) {
      audio.pause()
      onStateChange('idle')
      return
    }
    setError('')
    if (current !== index || audio.error) {
      audio.src = track.previewSrc
      setCurrent(index)
    }
    onStateChange('loading')
    try { await audio.play() } catch {
      if (audio.isConnected && request.current === attempt && !document.hidden) onStateChange('error')
    }
  }
  return <section className="taxi-radio" ref={panel} role="dialog" aria-labelledby="taxi-radio-title">
    <header><div><h2 id="taxi-radio-title">Taxi radio</h2><p className="radio-subtitle">On repeat</p></div><button ref={close} aria-label="Close taxi radio" onClick={() => onClose(true)}>×</button></header>
    {tracks?.length === 0 && <p className="radio-empty">Playlist coming soon.</p>}
    {tracks && tracks.length > 0 && <ul>{tracks.map((track, i) => {
      const active = current === i
      const playing = active && state === 'playing'
      const loading = active && state === 'loading'
      return <li key={track.title + track.artist} data-playing={playing}>
        {track.cover && <img src={track.cover} alt="" width="36" height="36" />}
        <span className="radio-track"><strong>{track.title}</strong><span>{track.artist}</span></span>
        {track.previewSrc && <button aria-label={`${playing ? 'Pause' : loading ? 'Cancel' : 'Play'} ${track.title} preview`}
          onClick={() => void toggle(track, i)}>
          {loading ? <span className="radio-loading" aria-hidden="true">…</span> :
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={playing ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'm7 4 13 8-13 8z'} /></svg>}
        </button>}
        {track.listenUrl && <a href={track.listenUrl} target="_blank" rel="noreferrer" aria-label={`Listen to ${track.title} on Apple Music (opens in a new tab)`} title="Listen on Apple Music">{!track.previewSrc && 'Listen '}↗</a>}
      </li>
    })}</ul>}
    {error && <p role="status" className="radio-empty">{error}</p>}
    {state === 'error' && <p role="status" className="radio-empty">Preview unavailable. Try again or listen on Apple Music.</p>}
    {state === 'loading' && <span role="status" className="radio-status">Loading preview</span>}
    <audio ref={player} preload="none"
      onPlaying={event => { if (!event.currentTarget.paused) onStateChange('playing') }}
      onPause={event => { if (event.currentTarget.paused && !event.currentTarget.error) onStateChange('idle') }}
      onWaiting={event => { if (!event.currentTarget.paused) onStateChange('loading') }}
      onEnded={() => onStateChange('idle')} onError={() => onStateChange('error')} />
  </section>
}
