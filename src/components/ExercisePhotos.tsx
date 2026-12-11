import { useEffect, useState } from 'react'
import { EXERCISE_IMAGES, imageUrl } from '../exerciseImages'

const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** Start/finish photos that flip back and forth like a short animation. Tap to pause. */
export function ExercisePhotos({ name }: { name: string }) {
  const files = EXERCISE_IMAGES[name]
  const [frame, setFrame] = useState(0)
  const [paused, setPaused] = useState(() => reduceMotion())

  useEffect(() => {
    if (!files || files.length < 2 || paused) return
    const t = setInterval(() => setFrame((f) => (f + 1) % files.length), 1300)
    return () => clearInterval(t)
  }, [files, paused])

  if (!files?.length) return null
  return (
    <figure className="photos" onClick={() => setPaused(!paused)}>
      {files.map((f, i) => (
        <img
          key={f}
          src={imageUrl(f)}
          alt={`${name}: ${i === 0 ? 'start' : 'finish'} position`}
          className={i === frame ? 'on' : ''}
        />
      ))}
      <figcaption>
        <span className={frame === 0 ? 'active' : ''} onClick={(e) => (e.stopPropagation(), setFrame(0), setPaused(true))}>
          Start
        </span>
        <span className={frame === 1 ? 'active' : ''} onClick={(e) => (e.stopPropagation(), setFrame(1), setPaused(true))}>
          Finish
        </span>
        <span className="muted">{paused ? '▶ tap to play' : '❚❚ tap to pause'}</span>
      </figcaption>
    </figure>
  )
}

export function ExerciseThumb({ name, onClick }: { name: string; onClick: () => void }) {
  const files = EXERCISE_IMAGES[name]
  if (!files?.length) return null
  return <img className="thumb" src={imageUrl(files[files.length - 1])} alt="" onClick={onClick} loading="lazy" />
}
