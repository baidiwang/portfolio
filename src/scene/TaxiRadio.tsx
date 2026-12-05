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
    let streetShift = 0
    const position = () => {
      const cabRect = cab.getBoundingClientRect()
      const roof = cabRect.top + streetShift
      const center = cabRect.left + cabRect.width / 2
      const width = box.offsetWidth, height = box.offsetHeight
      const clampX = (x: number) => Math.max(8, Math.min(innerWidth - width - 8, x))
      let left = clampX(center - width / 2)
      let top = roof - 10 - height
      const rooms = Array.from(street.querySelectorAll('.room-visual'), room => room.getBoundingClientRect())
      const overlaps = (x: number, y: number) => rooms.some(room =>
        x < room.right + 2 && x + width > room.left - 2 &&
        y < room.bottom + streetShift + 2 && y + height > room.top + streetShift - 2)
      let direction = 'up'
      let shift = 0
      if (overlaps(left, top)) {
        if (innerWidth <= 1000) {
          // Frame the parked cab above the player, retaining the scene's native scale.
          const camera = street.querySelector('.mobile-camera')!.getBoundingClientRect()
          const footer = street.querySelector('.scene-footer')!.getBoundingClientRect()
          const limit = (camera.height ? camera.top : footer.top) - 8
          const belowCab = cabRect.bottom + streetShift + 8
          shift = Math.max(0, belowCab + height - limit)
          top = belowCab - shift
          direction = 'down'
        } else {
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
      }
      streetShift = shift
      street.style.setProperty('--radio-street-shift', `${-shift}px`)
      box.dataset.placement = direction
      box.style.left = `${left}px`
      box.style.top = `${Math.max(8, Math.min(innerHeight - 8 - height, top))}px`
      box.style.setProperty('--radio-pin', `${Math.max(14, Math.min(width - 14, center - left))}px`)
      box.style.setProperty('--radio-side-pin', `${Math.max(10, Math.min(height - 10, roof - top))}px`)
    }
    const observer = new ResizeObserver(position)
    observer.observe(box); observer.observe(cab)
    window.addEventListener('resize', position)
    window.addEventListener('scroll', position, true)
    position()
    close.current!.focus({ preventScroll: true })
    return () => { street.style.removeProperty('--radio-street-shift'); observer.disconnect(); window.removeEventListener('resize', position); window.removeEventListener('scroll', position, true) }
  }, [taxi])
  useEffect(() => {
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.preventDefault(); onClose(true) } }
    const outside = (event: MouseEvent) => {
      const inside = event.composedPath().some(node =>
        node === panel.current || (node instanceof Element && node.matches('[data-radio-trigger], .scene-footer')))
      if (!inside) onClose(false)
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
