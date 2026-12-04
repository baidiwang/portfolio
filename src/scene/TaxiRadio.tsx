import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'

type Track = { title: string; artist: string; cover?: string; previewSrc?: string; listenUrl?: string }

function isTrack(value: unknown): value is Track {
  if (!value || typeof value !== 'object') return false
  const item = value as Partial<Track>
  return typeof item.title === 'string' && !!item.title.trim() && typeof item.artist === 'string' && !!item.artist.trim()
    && [item.previewSrc, item.listenUrl, item.cover].every(url => url === undefined || (typeof url === 'string' && /^(https?:\/\/|\/(?!\/))/.test(url)))
    && Boolean(item.previewSrc || item.listenUrl)
}

export function TaxiRadio({ taxi, onClose, onPlaying }: {
  taxi: RefObject<HTMLButtonElement | null>
  onClose: (restoreFocus: boolean) => void
  onPlaying: (value: boolean) => void
}) {
  const panel = useRef<HTMLElement>(null)
  const player = useRef<HTMLAudioElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const [tracks, setTracks] = useState<Track[] | null>(null)
  const [current, setCurrent] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)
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
      onPlaying(false)
    }
  }, [onPlaying])
  useLayoutEffect(() => {
    const box = panel.current!, cab = taxi.current!
    const position = () => {
      const r = cab.getBoundingClientRect()
      const margin = 12
      const left = Math.max(margin, Math.min(window.innerWidth - box.offsetWidth - margin, r.left + r.width / 2 - box.offsetWidth / 2))
      const rooms = Array.from(document.querySelectorAll('.room-visual'), el => el.getBoundingClientRect())
      const sill = Math.max(0, ...rooms.filter(room => room.right > left && room.left < left + box.offsetWidth).map(room => room.bottom))
      const separation = innerWidth <= 640 ? 8 : 10
      const spaceAbove = r.top - separation - sill - 2
      const list = box.querySelector('ul')
      const chromeHeight = box.offsetHeight - (list?.offsetHeight ?? 0)
      const rowHeight = list?.firstElementChild?.getBoundingClientRect().height ?? 0
      if (list) {
        const available = spaceAbove - chromeHeight
        box.style.setProperty('--radio-list-height', `${Math.max(rowHeight, available)}px`)
      } else {
        box.style.removeProperty('--radio-list-height')
      }
      box.style.left = `${left}px`
      const top = Math.max(sill + 2, r.top - separation - box.offsetHeight)
      box.style.top = `${Math.max(margin, Math.min(innerHeight - margin - box.offsetHeight, top))}px`
      box.style.setProperty('--radio-pin', `${Math.max(18, Math.min(box.offsetWidth - 18, r.left + r.width / 2 - left))}px`)
    }
    const observer = new ResizeObserver(position)
    observer.observe(box); observer.observe(cab)
    window.addEventListener('resize', position)
    window.addEventListener('scroll', position, true)
    position()
    close.current!.focus({ preventScroll: true })
    return () => { observer.disconnect(); window.removeEventListener('resize', position); window.removeEventListener('scroll', position, true) }
  }, [taxi])
  useEffect(() => {
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.preventDefault(); onClose(true) } }
    const outside = (event: PointerEvent) => {
      const target = event.target
      if (target instanceof Element && !panel.current?.contains(target) && !target.closest('[data-radio-trigger]')) onClose(false)
    }
    document.addEventListener('keydown', escape)
    document.addEventListener('pointerdown', outside)
    return () => { document.removeEventListener('keydown', escape); document.removeEventListener('pointerdown', outside) }
  }, [onClose])
  const playback = (value: boolean) => { setPlaying(value); onPlaying(value) }
  const toggle = async (track: Track, index: number) => {
    const audio = player.current!
    if (!track.previewSrc) return
    const attempt = ++request.current
    if (current === index && !audio.paused) { audio.pause(); return }
    setError('')
    if (current !== index) {
      audio.pause()
      playback(false)
      audio.src = track.previewSrc
      setCurrent(index)
    }
    try { await audio.play() } catch {
      if (audio.isConnected && request.current === attempt) setError('This preview could not play.')
    }
  }
  return <section className="taxi-radio" ref={panel} role="dialog" aria-labelledby="taxi-radio-title">
    <header><div><h2 id="taxi-radio-title">Taxi radio</h2><p className="radio-subtitle">On repeat</p></div><button ref={close} aria-label="Close taxi radio" onClick={() => onClose(true)}>×</button></header>
    {tracks?.length === 0 && <p className="radio-empty">Playlist coming soon.</p>}
    {tracks && tracks.length > 0 && <ul>{tracks.map((track, i) => <li key={i}>
      {track.cover && <img src={track.cover} alt="" width="34" height="34" />}
      <span className="radio-track"><strong>{track.title}</strong><span>{track.artist}</span></span>
      {track.previewSrc && <button aria-label={`${current === i && playing ? 'Pause' : 'Play'} ${track.title}`} onClick={() => void toggle(track, i)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={current === i && playing ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'm7 4 13 8-13 8z'} /></svg>
      </button>}
      {track.listenUrl && <a href={track.listenUrl} target="_blank" rel="noreferrer" aria-label={`Listen to ${track.title} (opens in a new tab)`}>↗</a>}
    </li>)}</ul>}
    {error && <p role="status" className="radio-empty">{error}</p>}
    <audio ref={player} preload="none" onPlaying={() => playback(true)} onPause={() => playback(false)}
      onWaiting={() => playback(false)} onEnded={() => playback(false)} onError={() => { playback(false); setError('This preview could not play.') }} />
  </section>
}
