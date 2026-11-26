import { useEffect, useRef } from 'react'
import type { Project } from '../content'
import './room-project-viewer.css'

export function ProjectDemoPlayer({ project }: { project: Project }) {
  const video = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const player = video.current!
    const hidden = () => { if (document.hidden) player.pause() }
    document.title = `${project.title} — full demo · Baidi Wang`
    document.addEventListener('visibilitychange', hidden)
    return () => { player.pause(); document.removeEventListener('visibilitychange', hidden) }
  }, [project])
  return <main className="project-demo-player" aria-label={`${project.title} full demo player`}>
    <header><h1>{project.title} — full demo</h1><a href={`/#${project.id}`}>View project</a></header>
    <video ref={video} controls playsInline preload="metadata" poster={`${project.media.src}.jpg`} width={project.media.width} height={project.media.height} aria-label={project.media.alt}>
      {(project.media.formats ?? ['webm','mp4']).map((format) => <source key={format} src={`${project.media.src}.${format}`} type={`video/${format}`} />)}
      <a href={`${project.media.src}.mp4`}>Open the full demo</a>
    </video>
  </main>
}
