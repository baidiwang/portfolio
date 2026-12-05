import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, MouseEvent } from 'react'
import { createScene } from './scene/engine'
import type { SceneController } from './scene/engine'
import { contact, windows, windowFromHash } from './scene/projects'
import type { WindowProject } from './scene/projects'
import { useSnowAmbience } from './scene/useSnowAmbience'
import { projectShade } from './scene/projectViewerGeometry'
import { roomImageStyle } from './scene/rooms'
import type { WorkCategory } from './content'

import { SceneProjectViewer } from './scene/SceneProjectViewer'
import { ProjectDemoPlayer } from './scene/ProjectDemoPlayer'
import { HomepageIntro, RadioBars } from './scene/HomepageIntro'
import { TaxiRadio, type RadioState } from './scene/TaxiRadio'
import './scene/street-radio.css'

const preview = import.meta.env.DEV
  ? new URLSearchParams(location.search)
  : new URLSearchParams()

function Icon({
  name,
}: {
  name: 'linkedin' | 'sound' | 'pause' | 'play'
}) {
  if (name === 'linkedin')
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20.45 2H3.55C2.69 2 2 2.68 2 3.52v16.96c0 .84.69 1.52 1.55 1.52h16.9c.86 0 1.55-.68 1.55-1.52V3.52c0-.84-.69-1.52-1.55-1.52ZM7.93 18.75H4.98V9.2h2.95v9.55ZM6.45 7.9a1.71 1.71 0 1 1 0-3.42 1.71 1.71 0 0 1 0 3.42Zm12.3 10.85H15.8V14.1c0-1.11-.02-2.54-1.55-2.54-1.55 0-1.79 1.21-1.79 2.46v4.73H9.51V9.2h2.83v1.31h.04c.39-.74 1.36-1.52 2.79-1.52 2.98 0 3.58 1.96 3.58 4.51v5.25Z" />
      </svg>
    )
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === 'sound' ? (
        <>
          <path d="m11 5-6 4H2v6h3l6 4V5Z" />
          <path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" />
        </>
      ) : name === 'pause' ? (
        <>
          <path d="M8 5v14M16 5v14" />
        </>
      ) : (
        <path d="m8 4 12 8-12 8V4Z" />
      )}
    </svg>
  )
}

export default function App() {
  const query = new URLSearchParams(location.search)
  const demoId = query.get('demo') ?? (query.get('pocketDemo') === 'full' ? 'pocket' : null)
  const project = windows.flatMap((entry) => entry.projects).find((entry) => entry.id === demoId)
  if (project) return <ProjectDemoPlayer project={project} />
  return <Portfolio />
}

function Portfolio() {
  const taxi = useRef<HTMLButtonElement>(null)
  const radioTrigger = useRef<HTMLButtonElement | null>(null)
  const [radioOpen, setRadioOpen] = useState(false)
  const [radioState, setRadioState] = useState<RadioState>('idle')
  const [radioCue, setRadioCue] = useState(false)
  const [videoPlaying, setVideoPlaying] = useState(false)
  const [pinned, setPinned] = useState<WorkCategory | null>(null)
  const [previewCategory, setPreviewCategory] = useState<WorkCategory | null>(null)
  const clearCategory = useCallback(() => { setPinned(null); setPreviewCategory(null) }, [])
  const scene = useRef<HTMLDivElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const home = useRef<HTMLElement>(null)
  const controller = useRef<SceneController | null>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const cameFromHome = useRef(false)
  const pointer = useRef('mouse')
  const toastTimer = useRef(0)
  const returningFromRoom = useRef(false)
  const waitForPointerMove = useRef(false)
  const [selected, setSelected] = useState(() => windowFromHash(location.hash))
  const [active, setActive] = useState<number | null>(null)
  const [paused, setPaused] = useState(
    () =>
      preview.has('still') ||
      matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [message, setMessage] = useState('')
  const [copyFallback, setCopyFallback] = useState(false)
  const [wing, setWing] = useState(0)
  const [ready, setReady] = useState(false)
  const category = previewCategory ?? pinned
  const matches = new Set(category?.projectIds.map(windowFromHash))
  const litRooms = selected || radioOpen ? [] : windows.filter((room, index) =>
    active !== null ? index === active : matches.has(room))
  const previewWork = (category: WorkCategory | null) => {
    if (category) setActive(null)
    setPreviewCategory(category)
  }
  const pickWork = (category: WorkCategory) => {
    setActive(null)
    setPreviewCategory(null)
    setPinned(current => current === category ? null : category)
    const view = viewport.current
    if (pinned === category || !view || view.scrollWidth <= view.clientWidth) return
    const bounds = view.getBoundingClientRect()
    const matching = new Set(category.projectIds.map(windowFromHash))
    const rooms = Array.from(view.querySelectorAll<HTMLElement>('.room'))
      .filter((_, index) => matching.has(windows[index])).map(room => room.getBoundingClientRect())
    if (rooms.length && !rooms.some(room => room.left >= bounds.left && room.right <= bounds.right)) {
      view.scrollTo({ left: view.scrollLeft + rooms[0].left + rooms[0].width / 2 - bounds.left - bounds.width / 2,
        behavior: paused ? 'instant' : 'smooth' })
    }
  }
  const announce = useCallback((text: string) => {
    setMessage(text)
    clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setMessage(''), 4500)
  }, [])
  const ambience = useSnowAmbience(radioState === 'playing' || radioState === 'loading' || videoPlaying, announce)
  const openRadio = (button: HTMLButtonElement) => {
    radioTrigger.current = button
    controller.current?.parkTaxi(true)
    setRadioCue(false)
    setPreviewCategory(null)
    setActive(null)
    setRadioOpen(true)
  }
  const closeRadio = useCallback((restoreFocus: boolean) => {
    setRadioOpen(false)
    if (restoreFocus) radioTrigger.current?.focus({ preventScroll: true })
    controller.current?.parkTaxi(false)
  }, [])

  useEffect(() => {
    const clear = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || selected || radioOpen) return
      clearCategory()
      setActive(null)
    }
    window.addEventListener('keydown', clear)
    return () => window.removeEventListener('keydown', clear)
  }, [clearCategory, selected, radioOpen])

  useEffect(() => {
    const engine = createScene(scene.current!, announce, taxi.current)
    controller.current = engine
    // A read-only snapshot is useful for local animation and route verification.
    if (import.meta.env.DEV)
      Object.assign(scene.current!, { sceneSnapshot: engine.snapshot })
    return () => {
      engine.dispose()
      clearTimeout(toastTimer.current)
    }
  }, [announce])
  useEffect(() => {
    controller.current?.setRunning(!paused)
  }, [paused])
  useEffect(() => {
    controller.current?.setActive(active)
  }, [active])
  useEffect(() => {
    if (active === null || selected || returningFromRoom.current) return
    let frame = 0
    const reveal = (event?: Event) => {
      if (
        !matchMedia(
          '(max-width: 640px), (max-width: 1000px) and (orientation: portrait)',
        ).matches
      )
        return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const view = viewport.current!
        const room = scene.current!.querySelector<HTMLElement>(
          `[data-window="${active}"]`,
        )!
        const caption = room.querySelector<HTMLElement>('.room-caption')!
        const bounds = view.getBoundingClientRect(),
          r = room.getBoundingClientRect(),
          c = caption.getBoundingClientRect()
        const left = Math.min(r.left, c.left),
          right = Math.max(r.right, c.right)
        if (left < bounds.left + 8 || right > bounds.right - 8) {
          view.scrollTo({
            left:
              view.scrollLeft + (left + right - bounds.left - bounds.right) / 2,
            behavior: paused || event?.type === 'resize' ? 'instant' : 'smooth',
          })
        }
      })
    }
    reveal()
    window.addEventListener('resize', reveal)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', reveal)
    }
  }, [active, paused, selected])
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => {
      if (media.matches) setPaused(true)
    }
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    const sync = () => {
      const project = windowFromHash(location.hash)
      if (project) closeRadio(false)
      cameFromHome.current = Boolean(project && history.state?.portfolioProject)
      setSelected(project)
    }
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
    }
  }, [closeRadio])
  useEffect(() => {
    home.current!.inert = Boolean(selected)
    if (selected && !returnFocus.current) {
      returnFocus.current = scene.current!.querySelector<HTMLAnchorElement>(
        `[data-window="${windows.indexOf(selected)}"]`,
      )
    }
    document.title = selected
      ? `${selected.title} · Baidi Wang`
      : 'Baidi Wang · design engineer based in NYC'
    if (!selected && returnFocus.current) {
      // Removing a modal can dispatch pointerenter under a stationary mouse.
      waitForPointerMove.current = true
      returningFromRoom.current = true
      returnFocus.current.focus({ preventScroll: true })
      returningFromRoom.current = false
      returnFocus.current = null
    }
  }, [selected])
  const openProject = (event: MouseEvent<HTMLAnchorElement>, index: number, id = windows[index].id) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    closeRadio(false)
    setPreviewCategory(null)
    setActive(null)
    returnFocus.current = event.currentTarget
    cameFromHome.current = true
    history.pushState({ portfolioProject: true }, '', `#${id}`)
    setSelected(windows[index])
  }
  const closeProject = () => {
    returningFromRoom.current = true
    if (cameFromHome.current) {
      cameFromHome.current = false
      history.back()
    } else {
      history.replaceState(null, '', location.pathname + location.search)
      setSelected(undefined)
    }
  }
  const nextProject = (project: WindowProject) => {
    history.replaceState(history.state, '', `#${project.id}`)
    const index = windows.indexOf(project)
    returnFocus.current = scene.current!.querySelector<HTMLAnchorElement>(
      `[data-window="${index}"]`,
    )
    setActive(null)
    setSelected(project)
  }
  const copyEmail = async () => {
    try {
      if (!navigator.clipboard?.writeText)
        throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(contact.contactEmail)
      setCopyFallback(false)
      announce('Email copied')
    } catch {
      setCopyFallback(true)
      announce('Copy unavailable. Select the address to copy it.')
    }
  }
  const pan = (direction: number) => {
    const element = viewport.current!
    element.scrollTo({
      left: direction === 0 ? 0 : element.scrollWidth,
      behavior: paused ? 'instant' : 'smooth',
    })
  }
  const previewRoom = (index: number) => {
    setPreviewCategory(null)
    controller.current?.setActive(index, true)
    setActive(index)
  }
  const roomDestination = (project: WindowProject) => {
    const matches = pinned?.projectIds.filter(id => windowFromHash(id) === project)
    return matches?.length === 1 ? matches[0] : project.id
  }
  const roomStyle = (index: number): CSSProperties => {
    const { x, y, w, h } = windows[index].rect
    return {
      left: `${(x / 1536) * 100}%`,
      top: `${(y / 1024) * 100}%`,
      width: `${(w / 1536) * 100}%`,
      height: `${(h / 1024) * 100}%`,
    }
  }
  return (
    <>
      <main
        className={`neighborhood ${paused ? 'motion-paused' : ''}`}
        data-typeface={preview.get('type') === 'manrope' ? 'manrope' : 'henny'}
        onPointerMove={event => {
          if (event.movementX || event.movementY) waitForPointerMove.current = false
        }}
        data-spotlit={litRooms.length > 0}
        data-radio-cue={radioCue && !radioOpen}
        data-radio-open={radioOpen}
        data-radio-playing={radioState === 'playing'}
        onClick={event => { if (!(event.target as Element).closest('a, button')) clearCategory() }}
        ref={home}
        aria-label="Baidi Wang's illustrated portfolio"
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setActive(null)
            setCopyFallback(false)
          }
        }}
      >
        <a
          className="skip-link"
          href={`#${windows[0].id}`}
          onClick={(event) => openProject(event, 0)}
        >
          Explore the projects
        </a>
        <HomepageIntro pinned={pinned} onPreview={previewWork} onRadioCue={setRadioCue} onPick={pickWork}
          onRadio={openRadio} radioOpen={radioOpen} />
        <canvas className="chimney-canvas" aria-hidden="true" />
        <div
          className="scene-viewport"
          ref={viewport}
          onScroll={() => {
            const el = viewport.current!
            setWing(
              el.scrollLeft > (el.scrollWidth - el.clientWidth) / 2 ? 1 : 0,
            )
          }}
          onClick={(event) => {
            if (!(event.target as HTMLElement).closest('.room')) {
              setActive(null)
            }
          }}
        >
          <div
            className={`scene-world ${ready ? 'is-ready' : ''} ${paused ? 'is-paused' : ''}`}
            ref={scene}
          >
            <div className="scene-backdrop">
              <div className="scene-surround" aria-hidden="true" />
              <img
                className="scene-image"
                src="/scene/city-resume-usps.webp"
                width="1536"
                height="1024"
                fetchPriority="high"
                alt="A snowy New York night. Six warm apartment windows surround a courtyard tree. A résumé shop and a USPS storefront overlook a crossing between two sidewalks."
                onLoad={() => setReady(true)}
              />
            </div>
            <div className="street-layer">
              <canvas className="street-canvas" aria-hidden="true" />
            </div>
            <div className="taxi-hit-layer">
              <button ref={taxi} className="taxi-target" data-radio-trigger aria-haspopup="dialog" aria-expanded={radioOpen}
                aria-label="Open taxi radio" onClick={event => openRadio(event.currentTarget)}>
                <RadioBars />
              </button>
            </div>
            {windows.map((project, index) => (
              <div
                key={project.id}
                data-lit={litRooms.includes(project)}
                className={`room ${active === index ? 'is-active' : ''} ${index < 3 ? 'room--west' : 'room--east'} ${index === 0 ? 'room--intro' : ''}`}
                style={roomStyle(index)}
                onPointerEnter={event => {
                  if (event.pointerType === 'mouse' && !selected && !radioOpen && !waitForPointerMove.current) previewRoom(index)
                }}
                onPointerMove={(event) => {
                  if (event.pointerType !== 'mouse' || selected || radioOpen) return
                  if (waitForPointerMove.current && (event.movementX || event.movementY)) previewRoom(index)
                  if (paused) return
                  const element = event.currentTarget
                  const bounds = element.getBoundingClientRect()
                  const x = Math.max(
                    -1,
                    Math.min(
                      1,
                      ((event.clientX - bounds.left) / bounds.width - 0.5) * 2,
                    ),
                  )
                  const y = Math.max(
                    -1,
                    Math.min(
                      1,
                      ((event.clientY - bounds.top) / bounds.height - 0.5) * 2,
                    ),
                  )
                  element.style.setProperty('--paper-turn', `${x * 1.4}deg`)
                  element.style.setProperty('--paper-shift', `${y * 3}px`)
                }}
                onPointerLeave={() => {
                  const element =
                    scene.current?.querySelectorAll<HTMLElement>('.room')[index]
                  element?.style.removeProperty('--paper-turn')
                  element?.style.removeProperty('--paper-shift')
                  if (
                    !scene.current
                      ?.querySelector(`[data-window="${index}"]`)
                      ?.matches(':focus-visible')
                  )
                    setActive(null)
                }}
              >
                <div className="room-visual">
                  <img
                    className="room-patch"
                    src="/scene/city-resume-usps.webp"
                    alt=""
                    style={roomImageStyle(project.scene, project.rect)}
                  />
                  <canvas className="resident-canvas" aria-hidden="true" />
                </div>
                <a
                  href={`#${roomDestination(project)}`}
                  className="room-enter"
                  data-window={index}
                  aria-label={`View ${project.title}. ${project.description}`}
                  onPointerDown={(event) => {
                    pointer.current = event.pointerType
                  }}
                  onFocus={() => {
                    if (returningFromRoom.current || selected || radioOpen) return
                    setPreviewCategory(null)
                    controller.current?.setActive(index)
                    setActive(index)
                    if (matchMedia('(max-width: 640px)').matches)
                      scene.current
                        ?.querySelector(`[data-window="${index}"]`)
                        ?.scrollIntoView({
                          block: 'nearest',
                          inline:
                            'center',
                        })
                  }}
                  onBlur={() => setActive(null)}
                  onClick={(event) => openProject(event, index, event.currentTarget.hash.slice(1))}
                >
                  <span className="room-caption">
                    <strong>{project.title}</strong>
                    <span className="caption-description">
                      {project.caption}
                    </span>
                  </span>
                </a>
              </div>
            ))}
            {litRooms.length > 0 && <svg className="street-spotlight" aria-hidden="true" focusable="false" viewBox="0 0 1536 1024">
              <path className="scene-night-wash" fillRule="evenodd" d={projectShade(litRooms.map(({ rect }) => ({
                left: rect.x, top: rect.y, width: rect.w, height: rect.h,
              })), 1536, 1024)} />
            </svg>}
            <canvas className="cat-canvas" aria-hidden="true" />
            <button
              className="cat-trigger illustrated-target"
              aria-label="Say hello to the cat"
              onClick={() => controller.current?.greetCat()}
            >
              <span className="scene-tooltip">Say hello to the cat</span>
            </button>
            <button
              className="cross-trigger illustrated-target"
              aria-label="Watch out for traffic"
              onClick={() => controller.current?.requestCrossing()}
            >
              <span className="scene-tooltip">Watch out for traffic</span>
            </button>
            <a
              className="storefront bookstore illustrated-target"
              href={contact.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View résumé (PDF, opens in a new tab)"
            >
              <span className="scene-tooltip">
                View résumé <span aria-hidden="true">↗</span>
              </span>
            </a>
            <button
              className="storefront post-office illustrated-target"
              aria-label={`Copy email: ${contact.contactEmail}`}
              onClick={() => void copyEmail()}
            >
              <span className="scene-tooltip">
                Copy email <small>{contact.contactEmail}</small>
              </span>
            </button>
            <canvas className="snow-canvas" aria-hidden="true" />
          </div>
        </div>
        <div
          className="mobile-camera"
          role="group"
          aria-label="Explore both sides of the street"
        >
          <button
            aria-label="Explore the west apartments"
            aria-pressed={wing === 0}
            onClick={() => pan(0)}
          >
            ← <span>West</span>
          </button>
          <span className="camera-track" aria-hidden="true">
            <i className={wing === 0 ? 'is-current' : ''} />
            <i className={wing === 1 ? 'is-current' : ''} />
          </span>
          <button
            aria-label="Explore the east apartments"
            aria-pressed={wing === 1}
            onClick={() => pan(1)}
          >
            <span>East</span> →
          </button>
        </div>
        <footer className="scene-footer">
          <div className="scene-controls">
            <button
              aria-label={
                ambience.on ? 'Turn background sound off' : 'Turn background sound on'
              }
              aria-pressed={ambience.on}
              onClick={() => void ambience.toggle()}
            >
              <Icon name="sound" />
              <span className="control-tooltip">
                Background sound {ambience.on ? 'off' : 'on'}
              </span>
            </button>
            <button
              aria-label={paused ? 'Resume street animation' : 'Pause street animation'}
              aria-pressed={paused}
              onClick={() => setPaused(!paused)}
            >
              <Icon name={paused ? 'play' : 'pause'} />
              <span className="control-tooltip">
                {paused ? 'Resume street animation' : 'Pause street animation'}
              </span>
            </button>
            <a
              href={contact.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn (opens in a new tab)"
            >
              <Icon name="linkedin" />
              <span className="control-tooltip">LinkedIn</span>
            </a>
          </div>
        </footer>
        {copyFallback && (
          <div
            className="copy-fallback"
            role="region"
            aria-label="Copy email manually"
          >
            <p>Copy unavailable. Select the address to copy it.</p>
            <input
              aria-label="Email address"
              readOnly
              value={contact.contactEmail}
              onFocus={(event) => event.target.select()}
            />
            <button onClick={() => setCopyFallback(false)}>Close</button>
          </div>
        )}
        <div
          className={`toast ${message ? 'is-visible' : ''}`}
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {message}
        </div>
      </main>
      {radioOpen && !selected && <TaxiRadio taxi={taxi} onClose={closeRadio} state={radioState} onStateChange={setRadioState} />}
      {selected && <SceneProjectViewer key={selected.id} selected={selected} motion={!paused} onClose={closeProject} onNext={nextProject} sceneRoot={scene} onPlaybackChange={setVideoPlaying} />}

    </>
  )
}
