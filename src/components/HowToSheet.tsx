import { HOWTO, videoLink } from '../exercises'
import { ExercisePhotos } from './ExercisePhotos'

export function HowToSheet({ name, onClose }: { name: string; onClose: () => void }) {
  const h = HOWTO[name]
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={`How to: ${name}`}>
        <div className="sheet-head">
          <h2>{name}</h2>
          <button onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <ExercisePhotos name={name} />
        {h ? (
          <>
            <p className="pill-muted">{h.muscles}</p>
            <h3>How to do it</h3>
            <ol className="steps">
              {h.steps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
            <h3>Avoid</h3>
            <ul className="mistakes">
              {h.mistakes.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </>
        ) : (
          <p className="muted">No guide for this exercise yet.</p>
        )}
        <a className="video" href={videoLink(name)} target="_blank" rel="noreferrer">
          ▶ Watch demo videos
        </a>
        <p className="muted small credit">Photos: free-exercise-db (public domain)</p>
      </div>
    </div>
  )
}
