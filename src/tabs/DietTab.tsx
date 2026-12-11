import { useState } from 'react'
import {
  DIET_RULES,
  GOALS,
  fmtItem,
  mealPlan,
  targets,
  weightAdvice,
  type Goal,
  type Profile,
} from '../diet'
import { todayKey, useLocal } from '../store'

interface WeighIn {
  date: string
  kg: number
}

export function DietTab() {
  const [profile, setProfile] = useLocal<Profile | null>('profile', null)
  const [editing, setEditing] = useState(false)

  if (!profile || editing)
    return (
      <ProfileForm
        initial={profile}
        onSave={(p) => {
          setProfile(p)
          setEditing(false)
        }}
        onCancel={profile ? () => setEditing(false) : undefined}
      />
    )
  return <DietPlan profile={profile} onEdit={() => setEditing(true)} />
}

function ProfileForm({
  initial,
  onSave,
  onCancel,
}: {
  initial: Profile | null
  onSave: (p: Profile) => void
  onCancel?: () => void
}) {
  const [p, setP] = useState<Profile>(
    initial ?? { sex: 'male', age: 25, heightCm: 172, weightKg: 70, goal: 'cut' },
  )
  const num = (k: keyof Profile) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setP({ ...p, [k]: Number(e.target.value) })
  const valid = p.age >= 14 && p.age <= 90 && p.heightCm >= 120 && p.heightCm <= 230 && p.weightKg >= 35 && p.weightKg <= 250

  return (
    <section>
      <p className="eyebrow">Diet</p>
      <h1>Your numbers</h1>
      <p className="muted">Used to calculate your calories and protein. Stays on this phone.</p>
      <div className="card">
        <div className="seg">
          {(['male', 'female'] as const).map((s) => (
            <button key={s} className={p.sex === s ? 'active' : ''} onClick={() => setP({ ...p, sex: s })}>
              {s === 'male' ? 'Male' : 'Female'}
            </button>
          ))}
        </div>
        <div className="row">
          <label>
            Age
            <input type="number" inputMode="numeric" value={p.age || ''} onChange={num('age')} />
          </label>
          <label>
            Height (cm)
            <input type="number" inputMode="numeric" value={p.heightCm || ''} onChange={num('heightCm')} />
          </label>
          <label>
            Weight (kg)
            <input type="number" inputMode="decimal" value={p.weightKg || ''} onChange={num('weightKg')} />
          </label>
        </div>
      </div>
      <h3>Goal</h3>
      {(Object.keys(GOALS) as Goal[]).map((g) => (
        <div
          key={g}
          className={`card choice ${p.goal === g ? 'selected' : ''}`}
          onClick={() => setP({ ...p, goal: g })}
        >
          <strong>{GOALS[g].label}</strong>
          <span className="muted">{GOALS[g].desc}</span>
        </div>
      ))}
      <p className="muted small">Not sure? If you can't see your abs, pick “Lose fat”.</p>
      <div className="row">
        {onCancel ? <button onClick={onCancel}>Cancel</button> : <span />}
        <button className="primary" disabled={!valid} onClick={() => onSave(p)}>
          Make my plan
        </button>
      </div>
    </section>
  )
}

function DietPlan({ profile, onEdit }: { profile: Profile; onEdit: () => void }) {
  const t = targets(profile)
  const plan = mealPlan(t)
  const day = todayKey()
  const [checks, setChecks] = useLocal<Record<string, boolean>>(`checks:${day}`, {})
  const [weights, setWeights] = useLocal<WeighIn[]>('weights', [])
  const [kg, setKg] = useState('')
  const [open, setOpen] = useState<string | null>(null)

  const toggle = (k: string) => setChecks({ ...checks, [k]: !checks[k] })
  const habits = [
    { k: 'water', label: '3 L water' },
    { k: 'steps', label: '8,000+ steps' },
    { k: 'sleep', label: '7+ hours sleep' },
  ]
  const habitsDone = habits.filter((h) => checks[h.k]).length
  const mealsDone = plan.meals.filter((m) => checks[m.name]).length

  // Weekly trend: average of last 7 days vs the 7 days before
  const sorted = [...weights].sort((a, b) => a.date.localeCompare(b.date))
  const avg = (from: number, to: number) => {
    const today = new Date(day).getTime() // both parsed as UTC midnight, so whole-day differences
    const xs = sorted.filter((w) => {
      const age = (today - new Date(w.date).getTime()) / 864e5
      return age >= from && age < to
    })
    return xs.length ? xs.reduce((s, w) => s + w.kg, 0) / xs.length : null
  }
  const thisWeek = avg(0, 7)
  const lastWeek = avg(7, 14)
  const change = thisWeek != null && lastWeek != null ? thisWeek - lastWeek : null

  const addWeight = () => {
    const v = Number(kg)
    if (!v) return
    setWeights([...weights.filter((w) => w.date !== day), { date: day, kg: v }])
    setKg('')
  }

  return (
    <section>
      <p className="eyebrow">Diet · {GOALS[profile.goal].label}</p>
      <h1>Daily targets</h1>
      <div className="macros">
        <div className="macro big">
          <strong>{t.kcal}</strong>
          <span>kcal</span>
        </div>
        <div className="macro">
          <strong>{t.protein} g</strong>
          <span>protein</span>
        </div>
        <div className="macro">
          <strong>{t.carbs} g</strong>
          <span>carbs</span>
        </div>
        <div className="macro">
          <strong>{t.fat} g</strong>
          <span>fat</span>
        </div>
      </div>
      <p className="muted small">
        Maintenance ≈ {t.maintenance} kcal. {profile.weightKg} kg · {profile.heightCm} cm · {profile.age} y ·{' '}
        <a onClick={onEdit}>edit</a>
      </p>

      <div className="row">
        <h3>
          Today's meals · {mealsDone}/{plan.meals.length}
        </h3>
        <span className="muted small">
          ≈ {plan.kcal} kcal · {plan.protein} g protein
        </span>
      </div>
      {plan.meals.map((m) => (
        <div key={m.name} className={`card meal ${checks[m.name] ? 'eaten' : ''}`}>
          <div className="meal-head">
            <div>
              <span className="muted small">{m.time}</span>
              <h2>{m.name}</h2>
            </div>
            <input type="checkbox" checked={!!checks[m.name]} onChange={() => toggle(m.name)} />
          </div>
          <ul>
            {m.items.map((i, k) => (
              <li key={k}>
                <span>{fmtItem(i)}</span>
                <span className="muted small">{Math.round(i.protein * i.qty)} g P</span>
              </li>
            ))}
          </ul>
          {m.swaps.length > 0 && (
            <>
              <button className="link" onClick={() => setOpen(open === m.name ? null : m.name)}>
                {open === m.name ? 'Hide swaps' : 'Swap ideas'}
              </button>
              {open === m.name && (
                <ul className="swaps">
                  {m.swaps.map((s, k) => (
                    <li key={k}>{s}</li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      ))}

      <h3>
        Daily habits · {habitsDone}/{habits.length}
      </h3>
      <div className="card">
        {habits.map((h) => (
          <label key={h.k} className="check">
            <input type="checkbox" checked={!!checks[h.k]} onChange={() => toggle(h.k)} />
            <span>{h.label}</span>
          </label>
        ))}
      </div>

      <h3>Weigh-in</h3>
      <div className="card">
        <div className="row">
          <input
            type="number"
            inputMode="decimal"
            placeholder="Today's weight (kg)"
            value={kg}
            onChange={(e) => setKg(e.target.value)}
          />
          <button className="primary" onClick={addWeight}>
            Save
          </button>
        </div>
        <p className="note">{weightAdvice(profile.goal, sorted.length >= 4 ? change : null)}</p>
        {sorted.length > 0 && (
          <p className="muted small">
            Recent: {sorted.slice(-7).map((w) => `${w.kg}`).join(' → ')} kg
            {thisWeek != null && ` · 7-day avg ${thisWeek.toFixed(1)} kg`}
          </p>
        )}
      </div>

      <h3>Rules for a lean body</h3>
      <ul className="tips">
        {DIET_RULES.map((r, i) => (
          <li key={i}>{r}</li>
        ))}
      </ul>
      <p className="muted small">
        Numbers are estimates. Adjust using your weekly weigh-ins. If you have a medical condition, check with a doctor
        or dietitian first.
      </p>
    </section>
  )
}
