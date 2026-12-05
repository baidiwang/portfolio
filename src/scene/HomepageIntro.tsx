import { Fragment, useLayoutEffect, useRef } from 'react'
import type { MouseEvent } from 'react'
import { homeIntroduction as copy, type WorkCategory } from '../content'

export function RadioBars() {
  return <span className="radio-bars" aria-hidden="true"><i /><i /><i /></span>
}

export function HomepageIntro({ pinned, onPreview, onPick, onProject, onRadioCue, onRadio, radioOpen }: {
  pinned: WorkCategory | null
  onPreview: (category: WorkCategory | null) => void
  onPick: (category: WorkCategory) => void
  onProject: (event: MouseEvent<HTMLAnchorElement>, id: string) => void
  onRadioCue: (active: boolean) => void
  onRadio: (button: HTMLButtonElement) => void
  radioOpen: boolean
}) {
  const header = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const el = header.current!
    const measure = () => el.parentElement!.style.setProperty('--sky-height', `${el.offsetTop + el.offsetHeight + 9}px`)
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    window.addEventListener('resize', measure)
    measure()
    return () => { observer.disconnect(); window.removeEventListener('resize', measure) }
  }, [])
  return <header className="identity home-intro" ref={header}>
    <div className="home-byline"><h1>{copy.name}</h1><span>{copy.role}</span></div>
    <p>{copy.lead}{copy.work.map(category => {
      const punctuation = category.after.match(/^[.,!?]+/)?.[0] ?? ''
      const interaction = {
        onPointerEnter: (event: React.PointerEvent) => { if (event.pointerType === 'mouse') onPreview(category) },
        onPointerLeave: () => onPreview(null),
        onFocus: () => onPreview(category),
        onBlur: () => onPreview(null),
        className: 'work-keyword',
      }
      return <Fragment key={category.label}><span className="work-phrase">{category.projectIds.length === 1 ?
        <a {...interaction} href={`#${category.projectIds[0]}`} onClick={event => onProject(event, category.projectIds[0])}>{category.label}</a> :
        <button {...interaction} type="button" aria-description="Select to keep matching rooms lit, then choose a window." aria-pressed={pinned === category} onClick={() => onPick(category)}>{category.label}</button>
      }{punctuation}</span>{category.after.slice(punctuation.length)}</Fragment>
    })}</p>
    <p className="music-line">{copy.musicLead}<button type="button" data-radio-trigger aria-haspopup="dialog" aria-expanded={radioOpen}
      onPointerEnter={event => { if (event.pointerType === 'mouse') onRadioCue(true) }} onPointerLeave={() => onRadioCue(false)}
      onFocus={() => onRadioCue(true)} onBlur={() => onRadioCue(false)}
      onClick={event => onRadio(event.currentTarget)}><span>{copy.music}</span><RadioBars /></button>{copy.musicEnd}</p>
  </header>
}
