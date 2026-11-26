import { useEffect, useRef } from 'react'
import type { Project } from '../content'
import './pocket-street.css'

/** Separate player for the untouched complete recording. */
export function PocketFullPlayer({ project }: { project: Project }) {
  const video = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const player = video.current!
    const pauseWhenHidden = () => {
      if (document.hidden) player.pause()
    }
    document.addEventListener('visibilitychange', pauseWhenHidden)
    return () => {
      player.pause()
      document.removeEventListener('visibilitychange', pauseWhenHidden)
    }
  }, [])
  return (
    <section
      className="pocket-full-player"
      aria-label="Pocket full demo player"
    >
      <h1>Pocket — full demo</h1>
      <video
        ref={video}
        controls
        playsInline
        preload="metadata"
        poster={project.media.src + '.jpg'}
        width={project.media.width}
        height={project.media.height}
        aria-label={project.media.alt}
      >
        <source src={project.media.src + '.mp4'} type="video/mp4" />
        <a href={project.media.src + '.mp4'}>Open the full demo</a>
      </video>
    </section>
  )
}
