import { Fragment, useEffect, useLayoutEffect, useRef } from 'react'
import type { MouseEvent } from 'react'
import { homeIntroduction as copy } from '../content'

export function RadioBars() {
  return <span className="radio-bars" aria-hidden="true"><i /><i /><i /></span>
}

export function HomepageIntro({ ready, enabled, motion, cue, onCue, onProject, onRadio, radioOpen }: {
  ready: boolean
  enabled: boolean
  motion: boolean
  cue: string | null
  onCue: (id: string | null) => void
  onProject: (event: MouseEvent<HTMLAnchorElement>, id: string) => void
  onRadio: (button: HTMLButtonElement) => void
  radioOpen: boolean
}) {
  const header = useRef<HTMLElement>(null)
  const visited = useRef(false)
  const timer = useRef(0)
  const stopSequence = () => clearTimeout(timer.current)

  useLayoutEffect(() => {
    const el = header.current!
    const measure = () => el.parentElement!.style.setProperty('--sky-height', `${el.offsetTop + el.offsetHeight + 9}px`)
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    window.addEventListener('resize', measure)
    measure()
    return () => { observer.disconnect(); window.removeEventListener('resize', measure) }
  }, [])
  useEffect(() => {
    if (!ready || !enabled || !motion || visited.current) return
    const show = (index: number) => {
      const phrase = copy.work[index]
      visited.current = true
      onCue(phrase?.projectId ?? null)
      if (phrase) timer.current = window.setTimeout(() => show(index + 1), 570)
    }
    timer.current = window.setTimeout(() => show(0), 400)
    return () => { stopSequence(); onCue(null) }
  }, [ready, enabled, motion, onCue])
  const cueLink = (id: string) => { visited.current = true; stopSequence(); onCue(id) }

  return <header className="identity home-intro" ref={header}>
    <div className="home-byline"><h1>{copy.name}</h1><span>{copy.role}</span></div>
    <p>{copy.lead}{copy.work.map(({ adjective, noun, after, projectId }) =>
      <Fragment key={projectId}><a href={`#${projectId}`} data-cue={cue === projectId}
        onMouseEnter={() => cueLink(projectId)} onMouseLeave={() => onCue(null)}
        onFocus={() => cueLink(projectId)} onBlur={() => onCue(null)}
        onClick={event => onProject(event, projectId)}><span>{adjective}</span> {noun}</a>{after}</Fragment>)}</p>
    <p className="music-line">{copy.musicLead}<button type="button" data-radio-trigger aria-haspopup="dialog" aria-expanded={radioOpen}
      onMouseEnter={() => cueLink('radio')} onMouseLeave={() => onCue(null)}
      onFocus={() => cueLink('radio')} onBlur={() => onCue(null)}
      aria-label={copy.music} onClick={event => onRadio(event.currentTarget)}><span>{copy.music}</span>{copy.musicEnd} <RadioBars /></button></p>
  </header>
}
