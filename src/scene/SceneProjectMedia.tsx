import { useEffect, useRef, useState } from 'react'
import type { ProjectMedia } from '../content'

export function SceneProjectMedia({ media, preview = false, title, onPlaybackChange }: {
  media: ProjectMedia
  preview?: boolean
  onPlaybackChange?: (playing: boolean) => void
  title: string
}) {
  const video = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const [feedback, setFeedback] = useState('')
  useEffect(() => {
    const player = video.current
    const hidden = () => { if (document.hidden) player?.pause() }
    document.addEventListener('visibilitychange', hidden)
    return () => {
      player?.pause()
      onPlaybackChange?.(false)
      document.removeEventListener('visibilitychange', hidden)
    }
  }, [onPlaybackChange])
  const playback = (active: boolean) => { setPlaying(active); onPlaybackChange?.(active) }
  const toggle = async () => {
    const player = video.current!
    setFeedback('')
    if (!player.paused) player.pause()
    else try { await player.play() } catch { setFeedback('Playback could not start. Try again or open the full demo.') }
  }
  const recording = <video ref={video} controls={!preview} playsInline preload="metadata"
    width={media.width} height={media.height} poster={`${media.src}.jpg`}
    aria-label={preview ? undefined : media.alt} aria-hidden={preview || undefined}
    onPlaying={() => playback(true)} onPause={() => playback(false)} onEnded={() => playback(false)}
    onWaiting={() => playback(false)}
    onLoadedData={() => setFailed(false)} onError={() => { playback(false); setFailed(true) }}>
    {(media.formats ?? ['webm', 'mp4']).map((format) => <source key={format} src={`${media.src}.${format}`} type={`video/${format}`} />)}
  </video>
  return <div className="scene-project-media" data-portrait={media.height > media.width} data-preview={preview}
    style={{ '--media-ratio': media.width / media.height } as React.CSSProperties}>
    {media.still ? <img src={`${media.src}.webp`} width={media.width} height={media.height} alt={media.alt} /> : preview ?
      <button className="scene-preview-toggle" aria-label={`${playing ? 'Pause' : 'Play'} ${title} preview`} aria-pressed={playing} onClick={() => void toggle()}>
        {recording}<span className="scene-play-mark" data-playing={playing}><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={playing ? 'M7 5h3v14H7zM14 5h3v14h-3z' : 'm8 4 12 8-12 8z'} /></svg></span>
      </button> : recording}
    {(failed || feedback) && <p className="scene-media-error" role="status">{failed ? 'This recording could not load. Open the full demo to try again.' : feedback}</p>}
  </div>
}
