import { useLayoutEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { windows, windowOrder, xrExperiments } from './projects'
import type { WindowProject } from './projects'
import { createVisitMotion } from './visitMotion'
import { projectLightLink, projectRoomFrame } from './projectViewerGeometry'
import { RoomShade, PanelReflectedLight } from './RoomLightConnection'
import type { RoomLightState } from './RoomLightConnection'
import { SceneProjectMedia } from './SceneProjectMedia'
import './room-project-viewer.css'

function Arrow({ direction = 'external' }: { direction?: 'previous' | 'next' | 'external' }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d={direction === 'external' ? 'M6 18 18 6M6 6h12v12' : direction === 'previous' ? 'M20 12H4m6-6-6 6 6 6' : 'M4 12h16m-6-6 6 6-6 6'} /></svg>
}
const pauseMedia = (root: HTMLElement | null) => root?.querySelectorAll('video').forEach((player) => player.pause())
const indexFromHash = (entry: WindowProject) => Math.max(0, entry.projects.findIndex((project) => `#${project.id}` === location.hash))

export function SceneProjectViewer({ selected, motion, onClose, onNext, sceneRoot, onPlaybackChange }: {
  selected: WindowProject
  onPlaybackChange?: (playing: boolean) => void
  motion: boolean
  onClose: () => void
  onNext?: (project: WindowProject) => void
  sceneRoot: RefObject<HTMLDivElement | null>
}) {
  const modal = useRef<HTMLDialogElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const scroll = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const enabled = useRef(motion)
  const leaving = useRef(false)
  const transitions = useRef<ReturnType<typeof createVisitMotion> | null>(null)
  const [geometry, setGeometry] = useState({ room: { left: 0, top: 0, width: 0, height: 0 }, panel: { left: 0, top: 0, width: 1, height: 1 }, viewport: { width: innerWidth, height: innerHeight } })
  const [light, setLight] = useState<RoomLightState>({ geometry: null, visible: false })
  const [expanded, setExpanded] = useState(false)
  const [projectIndex, setProjectIndex] = useState(() => indexFromHash(selected))
  const project = selected.projects[projectIndex]
  const article = selected.article
  const slot = windows.indexOf(selected)
  const floor = ['top', 'middle', 'bottom'][slot % 3]
  const west = selected.rect.x < 768
  const isPocket = project?.id === 'pocket'
  const gameplayFirst = project?.id === 'little-helper'
  const media = project?.previewMedia ?? project?.media ?? article?.media
  const entry = project ?? article!
  const summary = entry.oneLiner
  const role = !isPocket && project?.role ? <p className="scene-project-role">{project.role}</p> : null
  const introduction = (
    <section className="scene-project-intro" aria-label={`Introduction to ${entry.title}`}>
      {entry.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      {!gameplayFirst && role}
    </section>
  )
  useLayoutEffect(() => {
    scroll.current?.scrollTo({ top: 0, behavior: 'instant' })
  }, [project?.id, selected.id])
  const position = windowOrder.indexOf(windows.indexOf(selected))

  useLayoutEffect(() => { enabled.current = motion }, [motion])
  useLayoutEffect(() => {
    const sync = () => { pauseMedia(modal.current); setProjectIndex(indexFromHash(selected)) }
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    return () => { window.removeEventListener('hashchange', sync); window.removeEventListener('popstate', sync) }
  }, [selected])
  useLayoutEffect(() => {
    const root = sceneRoot.current!
    const room = root.querySelector(`[data-window="${windows.indexOf(selected)}"]`)!.closest('.room')!.querySelector('.room-visual')!
    const originalTransform = root.style.transform
    let offset = { x: 0, y: 0 }
    const viewportElement = root.parentElement!
    let measuring = false
    const measure = () => {
      if (measuring) return
      measuring = true
      try {
      const viewport = { width: modal.current!.clientWidth || innerWidth, height: modal.current!.clientHeight || innerHeight }
      let bounds = room.getBoundingClientRect()
      const world = root.getBoundingClientRect()
      if (root.closest('.neighborhood')?.getAttribute('data-project-viewer') === 'true') {
        const frame = projectRoomFrame(
          { left: world.left - offset.x, top: world.top - offset.y, width: world.width, height: world.height },
          { left: bounds.left - offset.x, top: bounds.top - offset.y, width: bounds.width, height: bounds.height }, viewport,
        )
        const moved = Math.abs(frame.x-offset.x) + Math.abs(frame.y-offset.y) > .25
        offset = { x: frame.x, y: frame.y }
        root.style.setProperty('transform', viewport.width <= 1000 ? `translate(${offset.x}px, ${offset.y}px)` : originalTransform)
        if (moved) root.parentElement!.dispatchEvent(new Event('scroll'))
        bounds = room.getBoundingClientRect()
      }
      // Resolve the room anchor before sampling the receiving edge for the light.
      card.current!.style.setProperty('--room-top', `${bounds.top}px`)
      card.current!.style.setProperty('--room-center', `${bounds.top + bounds.height / 2}px`)
      const panel = card.current!.getBoundingClientRect()
      setGeometry({ room: bounds, panel, viewport })
      const connection = projectLightLink(bounds,panel,viewport,expanded && viewport.width <= 1000)
      setLight((previous) => connection ? { geometry: connection, visible: true } : { ...previous, visible: false })
      const focused = document.activeElement as HTMLElement | null
      if (modal.current!.open && !leaving.current && (!focused || !modal.current!.contains(focused) || !focused.getClientRects().length)) heading.current!.focus({ preventScroll: true })
      } finally { measuring = false }
    }
    const observer = new ResizeObserver(measure)
    for (const node of [root, room, card.current!]) observer.observe(node)
    viewportElement.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    window.visualViewport?.addEventListener('resize', measure)
    measure()
    return () => {
      observer.disconnect(); viewportElement.removeEventListener('scroll', measure); window.removeEventListener('resize', measure); window.visualViewport?.removeEventListener('resize', measure)
      root.style.setProperty('transform', originalTransform)
      root.parentElement?.dispatchEvent(new Event('scroll'))
    }
  }, [selected, sceneRoot, expanded])
  useLayoutEffect(() => {
    const dialog = modal.current!
    const world = sceneRoot.current!
    const home = world.closest('.neighborhood') as HTMLElement
    const oldOverflow = document.documentElement.style.overflow
    home.dataset.projectViewer = 'true'
    document.documentElement.style.overflow = 'hidden'
    const manager = createVisitMotion({ hidden: () => document.hidden, reduced: () => !enabled.current || matchMedia('(prefers-reduced-motion: reduce)').matches })
    transitions.current = manager
    dialog.showModal()
    heading.current!.focus({ preventScroll: true })
    manager.track(dialog.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'ease-out', fill: 'both' }), () => { dialog.style.opacity = '1' })
    const hidden = () => { if (document.hidden) pauseMedia(dialog); manager.sync() }
    document.addEventListener('visibilitychange', hidden)
    return () => {
      pauseMedia(dialog); manager.cancel(); transitions.current = null
      delete home.dataset.projectViewer
      world.parentElement?.dispatchEvent(new Event('scroll'))
      document.documentElement.style.overflow = oldOverflow
      document.removeEventListener('visibilitychange', hidden)
      if (dialog.open) dialog.close()
    }
  }, [sceneRoot])
  const leave = () => {
    if (leaving.current || !transitions.current) return
    leaving.current = true
    pauseMedia(modal.current)
    const dialog = modal.current!, opacity = getComputedStyle(dialog).opacity
    transitions.current.cancel()
    card.current!.inert = true
    dialog.focus({ preventScroll: true })
    transitions.current.track(dialog.animate([{ opacity }, { opacity: 0 }], { duration: 160, easing: 'ease-out', fill: 'both' }), onClose)
  }
  const selectProject = (index: number) => {
    pauseMedia(modal.current)
    setProjectIndex(index)
    history.replaceState(history.state, '', `#${selected.projects[index].id}`)
  }
  const links = project ? [
    project.links.live && { href: project.links.live, label: isPocket ? 'Visit project' : project.links.liveLabel ?? 'Visit project' },
    project.links.code && { href: project.links.code, label: 'View code' },
    project.links.writeup && { href: project.links.writeup, label: 'Read the story' },
  ].filter((link): link is { href: string; label: string } => Boolean(link)) : []
  return <dialog ref={modal} className="scene-project-viewer" data-floor={floor} data-side={west ? 'right' : 'left'} data-expanded={expanded} data-motion={motion}
    aria-labelledby="scene-project-title" tabIndex={-1}
    onCancel={(event) => { event.preventDefault(); leave() }}
    onClick={(event) => { if (event.target === event.currentTarget) leave() }}
    onKeyDown={(event) => {
      if (event.key !== 'Tab') return
      const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button, a[href], video[controls]')).filter((node) => !node.closest('[inert]') && !node.hasAttribute('disabled') && node.tabIndex >= 0 && node.getClientRects().length > 0)
      const first = controls[0], last = controls[controls.length - 1]
      if (event.shiftKey && (document.activeElement === first || document.activeElement === heading.current)) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }}>
    <RoomShade light={light} room={geometry.room} viewport={geometry.viewport} />
    <div ref={card} className="scene-viewer-panel">
      <PanelReflectedLight light={light} panel={geometry.panel} />
      <header className="scene-viewer-header">
        <div className="scene-viewer-heading"><h2 ref={heading} tabIndex={-1} id="scene-project-title">{selected.title}</h2>{isPocket && <p>Independent project · Design &amp; development</p>}</div>
        <div className="scene-viewer-controls">
          <button className="scene-viewer-expand" aria-label={expanded ? 'Collapse' : 'Expand'} aria-expanded={expanded} aria-controls="scene-project-scroll" onClick={() => { setExpanded((value) => !value); scroll.current?.scrollTo({ top: 0, behavior: 'instant' }) }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d={expanded ? 'm6 9 6 6 6-6' : 'm6 15 6-6 6 6'} /></svg><span>{expanded ? 'Collapse' : 'Expand'}</span>
          </button>
          <button className="scene-viewer-close" aria-label="Close project" onClick={leave}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></button>
        </div>
        {selected.projects.length > 1 && <div className="scene-project-tabs" role="tablist" aria-label="Projects in this room">{selected.projects.map((entry, index) => <button key={entry.id} id={`tab-${entry.id}`} role="tab" aria-selected={projectIndex === index} aria-controls="scene-project-entry" tabIndex={projectIndex === index ? 0 : -1}
          onClick={() => selectProject(index)} onKeyDown={(event) => {
            if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
            event.preventDefault()
            const next = event.key === 'Home' ? 0 : event.key === 'End' ? selected.projects.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + selected.projects.length) % selected.projects.length
            selectProject(next)
            document.getElementById(`tab-${selected.projects[next].id}`)?.focus()
          }}>{entry.title}</button>)}</div>}
      </header>
      <div ref={scroll} id="scene-project-scroll" className="scene-viewer-body">
        <section data-gameplay-first={gameplayFirst || undefined} data-portrait={media && media.height > media.width} style={media && { '--media-ratio': media.width / media.height } as React.CSSProperties} id="scene-project-entry" aria-label={project?.title ?? article?.title} role={selected.projects.length > 1 ? 'tabpanel' : undefined} aria-labelledby={selected.projects.length > 1 ? `tab-${project.id}` : undefined}>
          <div className="scene-project-composition" data-portrait={media && media.height > media.width}>
            <p className="scene-project-description">{summary}</p>
            {gameplayFirst ? role : introduction}
            {media && <SceneProjectMedia onPlaybackChange={onPlaybackChange} key={media.src} media={media} preview={isPocket} title={project?.title ?? article!.title} />}
            <div className="scene-project-actions">
              {project && <a className="scene-primary-action" href={isPocket ? '/?pocketDemo=full#pocket' : `/?demo=${project.id}#${project.id}`} target="_blank" rel="noopener noreferrer" onClick={() => pauseMedia(modal.current)}>Watch full demo<Arrow /></a>}
              {links.map((link) => <a key={link.href} className="scene-project-link" href={link.href} target="_blank" rel="noopener noreferrer">{link.label}<Arrow /></a>)}
              {article?.href && <a className="scene-primary-action" href={article.href} target="_blank" rel="noopener noreferrer">Explore the graphics<Arrow /></a>}
            </div>
            {gameplayFirst && introduction}
          </div>
          {entry.stack?.length ? <ul className="scene-project-stack" aria-label="Tools and technologies">{entry.stack.map((tool) => <li key={tool}>{tool}</li>)}</ul> : null}
        </section>
        {selected.id === 'games' && <aside className="scene-xr-links" aria-label="XR experiments"><h3>XR experiments</h3>{xrExperiments.links.map((link) => <a className="scene-project-link" key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">{link.title}<Arrow /></a>)}</aside>}
        {onNext && <nav className="scene-viewer-navigation" aria-label="Project navigation">{([-1,1] as const).map((step) => {
          const next = windows[windowOrder[(position + step + windowOrder.length) % windowOrder.length]]
          return <button key={step} onClick={() => { pauseMedia(modal.current); onNext(next) }} aria-label={`${step < 0 ? 'Previous' : 'Next'} project: ${next.title}`}><Arrow direction={step < 0 ? 'previous' : 'next'} /><span>{next.title}</span></button>
        })}</nav>}
      </div>
    </div>
  </dialog>
}
