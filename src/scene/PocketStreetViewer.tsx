import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import type { WindowProject } from './projects'
import { windows } from './projects'
import { createVisitMotion } from './visitMotion'
import { pocketLightLink, pocketRoomPan, pocketStreetShade } from './pocketStreetGeometry'
import './pocket-street.css'

function Arrow() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12" /></svg>
}

export function PocketStreetViewer({ selected, motion, onClose, sceneRoot }: {
  selected: WindowProject
  motion: boolean
  onClose: () => void
  sceneRoot: RefObject<HTMLDivElement | null>
}) {
  const project = selected.projects[0]
  const dialog = useRef<HTMLDialogElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const shade = useRef<SVGSVGElement>(null)
  const cutout = useRef<SVGPathElement>(null)
  const transitions = useRef<ReturnType<typeof createVisitMotion> | null>(null)
  const leaving = useRef(false)
  const enabled = useRef(motion)
  const [failed, setFailed] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [expanded, setExpanded] = useState(false)
  const [light, setLight] = useState<ReturnType<typeof pocketLightLink>>(null)
  const [panelSize, setPanelSize] = useState({ width: 1, height: 1 })
  const id = useId().replaceAll(':', '')

  useLayoutEffect(() => { enabled.current = motion }, [motion])
  useLayoutEffect(() => {
    const root = sceneRoot.current!
    const room = root.querySelector(`[data-window="${windows.indexOf(selected)}"]`)!.closest('.room')!.querySelector('.room-visual')!
    const measure = () => {
      let bounds = room.getBoundingClientRect()
      // Reuse the street's native horizontal pan, without touching world scale.
      const viewport = root.parentElement!
      const pan = pocketRoomPan(bounds, innerWidth)
      if (Math.abs(pan) > 0.5) {
        viewport.scrollBy({ left: pan, behavior: 'instant' })
        bounds = room.getBoundingClientRect()
      }
      card.current!.style.setProperty('--pocket-context-end', `${Math.max(0, bounds.bottom + 16)}px`)
      const panel = card.current!.getBoundingClientRect()
      shade.current!.setAttribute('viewBox', `0 0 ${innerWidth} ${innerHeight}`)
      cutout.current!.setAttribute('d', pocketStreetShade(bounds, innerWidth, innerHeight))
      setPanelSize({ width: panel.width || 1, height: panel.height || 1 })
      setLight(pocketLightLink(bounds, panel, { width: innerWidth, height: innerHeight }, expanded && innerWidth <= 1000))
      const focused = document.activeElement as HTMLElement | null
      if (dialog.current!.open && !leaving.current && (!focused || !dialog.current!.contains(focused) || !focused.getClientRects().length))
        close.current!.focus({ preventScroll: true })
    }
    const observer = new ResizeObserver(measure)
    for (const node of [root, room, card.current!]) observer.observe(node)
    root.parentElement!.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    measure()
    return () => {
      observer.disconnect()
      root.parentElement?.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [sceneRoot, selected, expanded])

  useLayoutEffect(() => {
    const modal = dialog.current!
    const player = video.current!
    const root = sceneRoot.current!.closest('.neighborhood') as HTMLElement
    const oldOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    root.dataset.pocketStreet = 'true'
    const manager = createVisitMotion({ hidden: () => document.hidden, reduced: () => false })
    transitions.current = manager
    modal.showModal()
    close.current!.focus({ preventScroll: true })
    const reduced = !enabled.current || matchMedia('(prefers-reduced-motion: reduce)').matches
    manager.track(modal.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: reduced ? 80 : 180, easing: 'ease-out', fill: 'both',
    }), () => { modal.style.opacity = '1' })
    const visibility = () => {
      if (document.hidden) player.pause()
      manager.sync()
    }
    document.addEventListener('visibilitychange', visibility)
    return () => {
      player.pause()
      manager.cancel()
      transitions.current = null
      delete root.dataset.pocketStreet
      document.documentElement.style.overflow = oldOverflow
      document.removeEventListener('visibilitychange', visibility)
      if (modal.open) modal.close()
    }
  }, [sceneRoot])

  const leave = () => {
    if (leaving.current || !transitions.current) return
    leaving.current = true
    video.current?.pause()
    const modal = dialog.current!
    const from = getComputedStyle(modal).opacity
    transitions.current.cancel()
    modal.style.opacity = from
    card.current!.inert = true
    modal.focus({ preventScroll: true })
    const reduced = !enabled.current || matchMedia('(prefers-reduced-motion: reduce)').matches
    transitions.current.track(modal.animate([{ opacity: from }, { opacity: 0 }], {
      duration: reduced ? 80 : 160, easing: 'ease-out', fill: 'both',
    }), onClose)
  }
  const togglePlayback = async () => {
    const player = video.current!
    setFeedback('')
    if (!player.paused) player.pause()
    else try { await player.play() } catch { setFeedback('Playback could not start. Try again or watch the full demo.') }
  }

  return (
    <dialog ref={dialog} className="pocket-street" data-expanded={expanded} data-motion={motion}
      aria-labelledby="pocket-street-title" aria-describedby="pocket-street-subtitle" tabIndex={-1}
      onCancel={(event) => { event.preventDefault(); leave() }}
      onKeyDown={(event) => {
        if (event.key !== 'Tab') return
        const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button, a[href], summary, [tabindex="0"]'))
          .filter((node) => !node.closest('[inert]') && node.getClientRects().length > 0)
        const first = controls[0], last = controls[controls.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
      }}>
      <svg ref={shade} className="pocket-street-shade" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path ref={cutout} fill="#071329" fillOpacity=".85" fillRule="evenodd" />
      </svg>
      <svg className="pocket-street-spill" viewBox={`0 0 ${innerWidth} ${innerHeight}`} aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`${id}-spill`} gradientUnits="userSpaceOnUse" x1={light?.source.x} y1={light?.source.y} x2={light?.edge.x} y2={light?.edge.y}>
            <stop stopColor="#f1ce8b" stopOpacity=".23" /><stop offset=".6" stopColor="#e6be72" stopOpacity=".1" /><stop offset="1" stopColor="#e6be72" stopOpacity=".045" />
          </linearGradient>
          <filter id={`${id}-soft`} x="-50%" y="-60%" width="200%" height="220%"><feGaussianBlur stdDeviation="9" /></filter>
        </defs>
        <g opacity={light?.strength ?? 0} className="pocket-street-light-field"><path d={light?.path ?? ''} fill={`url(#${id}-spill)`} filter={`url(#${id}-soft)`} /></g>
      </svg>
      <div ref={card} className="pocket-street-card">
        <svg className="pocket-street-reflection" viewBox={`0 0 ${panelSize.width} ${panelSize.height}`} aria-hidden="true" focusable="false">
          <defs>
            <radialGradient id={`${id}-reflection`}><stop stopColor="#e6be72" stopOpacity=".14" /><stop offset="1" stopColor="#e6be72" stopOpacity="0" /></radialGradient>
            <filter id={`${id}-edge`} x="-200%" y="-20%" width="500%" height="140%"><feGaussianBlur stdDeviation="1.3" /></filter>
            <linearGradient id={`${id}-edge-fade`} x2="0" y2="1"><stop stopColor="#e6be72" stopOpacity="0" /><stop offset=".5" stopColor="#e6be72" stopOpacity=".36" /><stop offset="1" stopColor="#e6be72" stopOpacity="0" /></linearGradient>
          </defs>
          {light && <g opacity={light.strength} className="pocket-street-light-field">
            <ellipse cx={light.reflection.x} cy={light.reflection.y} rx={light.axis === 'horizontal' ? 92 : light.reflection.radius} ry={light.axis === 'horizontal' ? light.reflection.radius : 65} fill={`url(#${id}-reflection)`} />
            {light.axis === 'horizontal' && <rect x={panelSize.width - 1} y={light.reflection.y - light.reflection.radius} width="1" height={light.reflection.radius * 2} fill={`url(#${id}-edge-fade)`} filter={`url(#${id}-edge)`} />}
          </g>}
        </svg>
        <button ref={close} className="pocket-street-close" aria-label="Close Pocket project" onClick={leave}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
        </button>
        <button className="pocket-street-expand" aria-expanded={expanded} aria-controls="pocket-street-content" onClick={() => {
          if (expanded) card.current!.querySelector('.pocket-street-scroll')!.scrollTo({ top: 0, behavior: 'instant' })
          setExpanded((value) => !value)
        }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d={expanded ? 'm6 9 6 6 6-6' : 'm6 15 6-6 6 6'} /></svg>
          {expanded ? 'Collapse' : 'Expand'}
        </button>
        <div className="pocket-street-scroll" id="pocket-street-content">
          <header><h2 id="pocket-street-title">{project.title}</h2><p id="pocket-street-subtitle">Independent project · Design &amp; development</p></header>
          <div className="pocket-street-main">
            <p className="pocket-street-description">{project.oneLiner}</p>
            <div className="pocket-street-media">
              <button className="pocket-street-preview" aria-label={playing ? 'Pause preview' : 'Play preview'} aria-pressed={playing} data-playing={playing} onClick={() => void togglePlayback()}>
                <video ref={video} playsInline preload="metadata" width="320" height="664" poster="/media/pocket-preview.jpg" aria-hidden="true"
                  onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onError={() => setFailed(true)}>
                  <source src="/media/pocket-preview.mp4" type="video/mp4" />
                </video>
                <span className="pocket-street-play-mark"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={playing ? 'M7 5h3v14H7zM14 5h3v14h-3z' : 'm8 4 12 8-12 8z'} /></svg></span>
              </button>
              {(failed || feedback) && <p className="pocket-street-error" role="status">{failed ? 'The preview could not load. Watch the full demo instead.' : feedback}</p>}
            </div>
            <div className="pocket-street-actions">
              <p className="pocket-street-platform">{project.stack.join(' · ')} · In development</p>
              <a className="pocket-street-full" href="/?pocketDemo=full#pocket" target="_blank" rel="noopener noreferrer" onClick={() => video.current?.pause()}>Watch full demo<Arrow /></a>
              <a className="pocket-street-link" href={project.links.live} target="_blank" rel="noopener noreferrer">Visit project<Arrow /></a>
            </div>
          </div>
          <details className="pocket-street-about"><summary>About this project<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 12h14" /><path className="pocket-street-plus" d="M12 5v14" /></svg></summary>{project.body?.map((text) => <p key={text}>{text}</p>)}</details>
        </div>
      </div>
    </dialog>
  )
}
