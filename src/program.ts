import type { ExerciseTemplate, Routine } from './db'

/**
 * "Lean & Athletic" — 5-day beginner program, full gym.
 * Upper/Lower split twice a week plus one conditioning & core day.
 * Progression: double progression. Work inside the rep range; once every set
 * hits the top of the range with good form, add weight next session.
 */

const ex = (
  name: string,
  sets: number,
  reps: string,
  rest: number,
  cue: string,
  opts: Partial<ExerciseTemplate> = {},
): ExerciseTemplate => ({ name, sets, reps, rest, cue, unit: 'reps', increment: 2.5, ...opts })

export const PROGRAM_NAME = 'Lean & Athletic (5-day beginner)'

export const PROGRAM: Omit<Routine, 'id'>[] = [
  {
    order: 1,
    name: 'Upper A',
    focus: 'Chest, back, shoulders',
    exercises: [
      ex('Barbell Bench Press', 3, '6-10', 150, 'Shoulder blades pinched, bar to lower chest, feet planted.'),
      ex('Lat Pulldown', 3, '8-12', 90, 'Pull elbows down to your ribs, chest up. No swinging.'),
      ex('Seated Dumbbell Shoulder Press', 3, '8-12', 90, 'Press up and slightly in. Stop just short of lockout.', { increment: 2 }),
      ex('Seated Cable Row', 3, '10-12', 90, 'Sit tall, squeeze shoulder blades together, 1s pause.'),
      ex('Dumbbell Lateral Raise', 3, '12-15', 60, 'Lead with elbows, raise to shoulder height. Light and strict.', { increment: 1 }),
      ex('Cable Triceps Pushdown', 2, '10-15', 60, 'Elbows pinned to your sides.'),
      ex('Hanging Knee Raise', 3, '10-15', 60, 'Curl pelvis up, no swinging. Slow on the way down.', { increment: 0 }),
    ],
  },
  {
    order: 2,
    name: 'Lower A',
    focus: 'Quads, hamstrings, core',
    exercises: [
      ex('Goblet Squat', 3, '8-12', 120, 'Dumbbell at chest, sit between your heels, knees track over toes.', { increment: 2 }),
      ex('Dumbbell Romanian Deadlift', 3, '8-12', 120, 'Hips back, soft knees, flat back. Feel the hamstring stretch.', { increment: 2 }),
      ex('Walking Lunge', 2, '10-12', 90, 'Reps per leg. Long stride, upright torso.', { increment: 2 }),
      ex('Lying Leg Curl', 3, '10-15', 60, 'Control the lowering, 2 seconds down.'),
      ex('Standing Calf Raise', 3, '12-15', 60, 'Full stretch at the bottom, pause at the top.', { increment: 5 }),
      ex('Plank', 3, '30-60', 60, 'Squeeze glutes, ribs down. Hold in seconds.', { unit: 'sec', increment: 0 }),
    ],
  },
  {
    order: 3,
    name: 'Athletic & Core',
    focus: 'Conditioning, core, grip',
    exercises: [
      ex('Jump Rope', 5, '60', 30, '60 seconds on, 30 off. Stay light on the balls of your feet.', { unit: 'sec', increment: 0 }),
      ex('Kettlebell Swing', 4, '15-20', 60, 'Hinge, snap hips forward. Arms are just ropes.', { increment: 4 }),
      ex('Push-up', 3, '8-20', 60, 'Body in one straight line, chest to fist height.', { increment: 0 }),
      ex('Ab Wheel Rollout', 3, '6-12', 60, 'Start from knees. Keep ribs down, don’t let the lower back sag.', { increment: 0 }),
      ex('Farmer’s Carry', 3, '40', 90, 'Heavy dumbbells, tall posture, short quick steps. Distance in metres.', { unit: 'm', increment: 2 }),
      ex('Side Plank', 2, '20-45', 45, 'Seconds per side. Hips high, body straight.', { unit: 'sec', increment: 0 }),
      ex('Lying Leg Raise', 3, '10-15', 45, 'Lower back pressed into the floor, legs straight, slow down.', { increment: 0 }),
    ],
  },
  {
    order: 4,
    name: 'Upper B',
    focus: 'Upper chest, lats, arms',
    exercises: [
      ex('Incline Dumbbell Press', 3, '8-12', 120, '30° bench. Lower to upper chest, elbows ~45°.', { increment: 2 }),
      ex('Assisted Pull-up', 3, '6-10', 120, 'Use the machine or a band. Chin over bar, full hang at bottom. Log the assistance as weight and reduce it over time.', { increment: -5 }),
      ex('Chest-Supported Dumbbell Row', 3, '10-12', 90, 'Chest on an incline bench, row to your hips.', { increment: 2 }),
      ex('Cable Face Pull', 3, '12-15', 60, 'Rope to your forehead, pull the ends apart. Great for posture.'),
      ex('Dumbbell Lateral Raise', 3, '12-15', 60, 'Lead with elbows, raise to shoulder height. Light and strict.', { increment: 1 }),
      ex('Dumbbell Biceps Curl', 3, '10-12', 60, 'No swinging. Squeeze at the top, slow down.', { increment: 1 }),
      ex('Cable Crunch', 3, '12-15', 60, 'Kneel, curl your ribs toward your hips. Don’t pull with arms.'),
    ],
  },
  {
    order: 5,
    name: 'Lower B',
    focus: 'Glutes, legs, core',
    exercises: [
      ex('Leg Press', 3, '10-15', 120, 'Feet shoulder width, lower until hips start to tuck, don’t lock knees.', { increment: 5 }),
      ex('Barbell Hip Thrust', 3, '8-12', 90, 'Chin tucked, drive through heels, squeeze glutes 1s at the top.', { increment: 5 }),
      ex('Bulgarian Split Squat', 2, '8-12', 90, 'Reps per leg. Rear foot on bench, front shin fairly vertical.', { increment: 2 }),
      ex('Leg Extension', 2, '12-15', 60, 'Pause 1s at the top.'),
      ex('Seated Calf Raise', 3, '12-15', 60, 'Full stretch, pause at the top.', { increment: 5 }),
      ex('Pallof Press', 3, '10-12', 60, 'Reps per side. Cable at chest height, press out and resist the twist.'),
    ],
  },
]

export const PROGRAM_TIPS = [
  'Weeks 1–2: pick weights where you could do ~3 more reps. Learn the movements first.',
  'When every set hits the top of the rep range with good form, the app tells you to add weight.',
  'Lean look = low body fat. Eat ~1.6–2 g protein per kg body weight daily.',
  'If you want to lose fat, eat slightly less than you burn (~300–500 kcal/day). Don’t crash diet.',
  'Walk 8–10k steps a day. Sleep 7–9 hours. That’s where the results come from.',
  'Rest at least 1 day a week. If a joint hurts (not muscle burn), stop that exercise.',
]
