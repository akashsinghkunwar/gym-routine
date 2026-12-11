// How-to guide for every exercise in the program: muscles, steps, common mistakes.

export interface HowTo {
  muscles: string
  steps: string[]
  mistakes: string[]
}

export const HOWTO: Record<string, HowTo> = {
  'Barbell Bench Press': {
    muscles: 'Chest, front shoulders, triceps',
    steps: [
      'Lie with eyes under the bar, feet flat on the floor.',
      'Squeeze shoulder blades together and down; keep a small arch in your upper back.',
      'Grip slightly wider than shoulders. Unrack with straight arms.',
      'Lower the bar to your lower chest with elbows ~45° from your body, then press up and slightly back.',
    ],
    mistakes: ['Elbows flared out to 90°, which hurts the shoulders', 'Bouncing the bar off the chest', 'Hips lifting off the bench'],
  },
  'Lat Pulldown': {
    muscles: 'Lats, upper back, biceps',
    steps: [
      'Set the knee pad so your thighs are locked in.',
      'Grip just outside shoulder width, palms facing away.',
      'Lean back slightly, chest up. Pull the bar to your upper chest by driving elbows down.',
      'Control the bar back up until arms are straight.',
    ],
    mistakes: ['Leaning way back and swinging', 'Pulling behind the neck', 'Stopping halfway up (no full stretch)'],
  },
  'Seated Dumbbell Shoulder Press': {
    muscles: 'Shoulders, triceps',
    steps: [
      'Set the bench upright (80–90°). Dumbbells at shoulder height, palms forward.',
      'Brace your core and keep your back against the pad.',
      'Press up until the dumbbells nearly touch overhead.',
      'Lower slowly back to ear/shoulder level.',
    ],
    mistakes: ['Arching the lower back off the pad', 'Lowering only halfway'],
  },
  'Seated Cable Row': {
    muscles: 'Mid back, lats, rear shoulders',
    steps: [
      'Sit tall with knees slightly bent, feet on the platform.',
      'Pull the handle to your belly button, squeezing shoulder blades together.',
      'Pause 1 second, then let your arms straighten and shoulders reach forward.',
    ],
    mistakes: ['Rocking the torso back and forth', 'Shrugging shoulders up to the ears'],
  },
  'Dumbbell Lateral Raise': {
    muscles: 'Side shoulders (width)',
    steps: [
      'Stand tall, dumbbells at your sides, slight bend in elbows.',
      'Raise arms out to the side, leading with elbows, to shoulder height.',
      'Lower slowly over 2 seconds.',
    ],
    mistakes: ['Going too heavy and swinging', 'Shrugging with the traps', 'Raising above shoulder height'],
  },
  'Cable Triceps Pushdown': {
    muscles: 'Triceps',
    steps: [
      'Stand facing the cable with a rope or bar at chest height.',
      'Pin elbows to your sides.',
      'Push down until arms are straight, squeeze, then let it come back to 90°.',
    ],
    mistakes: ['Elbows moving forward', 'Leaning body weight onto the bar'],
  },
  'Hanging Knee Raise': {
    muscles: 'Lower abs, hip flexors',
    steps: [
      'Hang from a bar with straight arms, shoulders engaged.',
      'Bring knees up toward your chest by curling your pelvis up.',
      'Lower slowly without swinging.',
    ],
    mistakes: ['Swinging for momentum', 'Only lifting legs without curling the pelvis'],
  },
  'Goblet Squat': {
    muscles: 'Quads, glutes, core',
    steps: [
      'Hold a dumbbell vertically against your chest.',
      'Feet shoulder width, toes slightly out.',
      'Sit down between your heels, chest up, knees following toes.',
      'Go as low as you can with a flat back, then drive up through the whole foot.',
    ],
    mistakes: ['Knees caving in', 'Heels lifting', 'Rounding the back at the bottom'],
  },
  'Dumbbell Romanian Deadlift': {
    muscles: 'Hamstrings, glutes, lower back',
    steps: [
      'Stand holding dumbbells in front of your thighs, knees soft.',
      'Push your hips back, sliding the weights down your legs.',
      'Stop when you feel a strong hamstring stretch (usually mid-shin), back flat.',
      'Drive hips forward to stand up and squeeze glutes.',
    ],
    mistakes: ['Rounding the back', 'Bending knees into a squat', 'Weights drifting away from legs'],
  },
  'Walking Lunge': {
    muscles: 'Quads, glutes',
    steps: [
      'Hold dumbbells at your sides, stand tall.',
      'Take a long step; lower until the back knee nearly touches the floor.',
      'Push through the front heel and step through into the next lunge.',
    ],
    mistakes: ['Short steps (knee shoots far past toes)', 'Leaning forward a lot'],
  },
  'Lying Leg Curl': {
    muscles: 'Hamstrings',
    steps: [
      'Lie face down, pad just above your heels, knees just off the bench edge.',
      'Curl your heels toward your glutes.',
      'Lower over 2 seconds to almost straight.',
    ],
    mistakes: ['Hips lifting off the pad', 'Dropping the weight quickly'],
  },
  'Standing Calf Raise': {
    muscles: 'Calves',
    steps: [
      'Balls of feet on the platform edge, heels hanging.',
      'Lower heels for a full stretch.',
      'Rise as high as possible, pause 1 second.',
    ],
    mistakes: ['Bouncing', 'Half reps'],
  },
  Plank: {
    muscles: 'Core',
    steps: [
      'Forearms on the floor, elbows under shoulders.',
      'Body in a straight line from head to heels.',
      'Squeeze glutes and pull ribs down. Breathe normally.',
    ],
    mistakes: ['Hips sagging', 'Butt up in the air', 'Holding your breath'],
  },
  'Jump Rope': {
    muscles: 'Calves, conditioning',
    steps: [
      'Elbows close to your body, turn the rope with your wrists.',
      'Small hops, about 2–3 cm off the ground, on the balls of your feet.',
      'Keep a steady rhythm. If you trip, just restart.',
    ],
    mistakes: ['Jumping too high', 'Big arm circles'],
  },
  'Kettlebell Swing': {
    muscles: 'Glutes, hamstrings, core, conditioning',
    steps: [
      'Bell a foot in front of you. Hinge and grab it, flat back.',
      'Hike it back between your legs like a football.',
      'Snap your hips forward hard. The bell floats to chest height.',
      'Let it fall back and hinge again. Arms stay relaxed.',
    ],
    mistakes: ['Squatting instead of hinging', 'Lifting with the arms', 'Leaning back at the top'],
  },
  'Push-up': {
    muscles: 'Chest, shoulders, triceps, core',
    steps: [
      'Hands slightly wider than shoulders, body in a straight line.',
      'Lower until your chest is a fist above the floor, elbows ~45°.',
      'Push back up to straight arms.',
      'Too hard? Do them with hands on a bench.',
    ],
    mistakes: ['Hips sagging', 'Half reps', 'Elbows flared straight out'],
  },
  'Ab Wheel Rollout': {
    muscles: 'Abs, core',
    steps: [
      'Kneel on a mat, hands on the wheel under your shoulders.',
      'Brace your abs and roll forward slowly as far as you can without your back sagging.',
      'Pull back with your abs to the start.',
    ],
    mistakes: ['Lower back arching/sagging', 'Going too far too soon'],
  },
  'Farmer’s Carry': {
    muscles: 'Grip, traps, core',
    steps: [
      'Pick up heavy dumbbells with a flat back.',
      'Stand tall, shoulders back and down.',
      'Walk with short, quick steps for the target distance.',
    ],
    mistakes: ['Leaning to one side', 'Shoulders rounding forward'],
  },
  'Side Plank': {
    muscles: 'Obliques, core',
    steps: [
      'Lie on your side, elbow under shoulder, feet stacked.',
      'Lift hips so your body is a straight line.',
      'Hold, then switch sides.',
    ],
    mistakes: ['Hips dropping', 'Rolling forward or back'],
  },
  'Lying Leg Raise': {
    muscles: 'Lower abs',
    steps: [
      'Lie on your back, hands under your hips.',
      'Press your lower back into the floor.',
      'Raise straight legs to vertical, lower slowly without your back lifting.',
    ],
    mistakes: ['Lower back arching off the floor', 'Dropping legs fast'],
  },
  'Incline Dumbbell Press': {
    muscles: 'Upper chest, shoulders, triceps',
    steps: [
      'Set the bench to about 30°. Dumbbells at chest level.',
      'Shoulder blades back and down, feet planted.',
      'Press up and slightly in, then lower to the upper chest with control.',
    ],
    mistakes: ['Bench too steep (turns into a shoulder press)', 'Elbows flared to 90°'],
  },
  'Assisted Pull-up': {
    muscles: 'Lats, upper back, biceps',
    steps: [
      'Use the assisted machine (knee pad) or a band. More assistance = easier.',
      'Grip slightly wider than shoulders, start from a full hang.',
      'Pull until your chin clears the bar, driving elbows down.',
      'Lower all the way. Reduce assistance over time.',
    ],
    mistakes: ['Half reps', 'Kicking legs for momentum'],
  },
  'Chest-Supported Dumbbell Row': {
    muscles: 'Upper back, lats, rear shoulders',
    steps: [
      'Lie face down on an incline bench (30–45°), dumbbells hanging.',
      'Row the dumbbells toward your hips, squeezing shoulder blades.',
      'Lower to a full stretch.',
    ],
    mistakes: ['Lifting chest off the bench', 'Shrugging'],
  },
  'Cable Face Pull': {
    muscles: 'Rear shoulders, upper back (posture)',
    steps: [
      'Rope at forehead height, thumbs pointing back toward you.',
      'Pull the rope toward your face, spreading the ends apart.',
      'Finish with hands beside your ears, elbows high. Pause, return slowly.',
    ],
    mistakes: ['Going too heavy and leaning back', 'Elbows dropping low'],
  },
  'Dumbbell Biceps Curl': {
    muscles: 'Biceps',
    steps: [
      'Stand tall, dumbbells at your sides, palms forward.',
      'Curl up keeping elbows by your sides.',
      'Squeeze at the top, lower over 2 seconds.',
    ],
    mistakes: ['Swinging the body', 'Elbows moving forward'],
  },
  'Cable Crunch': {
    muscles: 'Abs',
    steps: [
      'Kneel facing a high cable, rope behind your head.',
      'Crunch down, bringing ribs toward hips. Hips stay still.',
      'Return slowly until your abs stretch.',
    ],
    mistakes: ['Pulling with the arms', 'Sitting back onto heels (hip movement)'],
  },
  'Leg Press': {
    muscles: 'Quads, glutes',
    steps: [
      'Feet shoulder width in the middle of the platform.',
      'Lower until knees are at about 90° or your hips start to lift.',
      'Press through the whole foot. Don’t lock your knees at the top.',
    ],
    mistakes: ['Lower back rounding off the seat', 'Locking knees out hard'],
  },
  'Barbell Hip Thrust': {
    muscles: 'Glutes, hamstrings',
    steps: [
      'Upper back on a bench, bar over your hips (use a pad).',
      'Feet flat, shins vertical at the top.',
      'Tuck your chin and drive hips up until your body is flat from knees to shoulders.',
      'Squeeze glutes 1 second, lower with control.',
    ],
    mistakes: ['Arching the lower back at the top', 'Feet too far away (hamstrings take over)'],
  },
  'Bulgarian Split Squat': {
    muscles: 'Quads, glutes',
    steps: [
      'Back foot on a bench, front foot about two steps forward.',
      'Lower straight down until the back knee nearly touches the floor.',
      'Drive through the front heel to stand. Finish all reps, then switch legs.',
    ],
    mistakes: ['Front foot too close to the bench', 'Losing balance: hold something with one hand'],
  },
  'Leg Extension': {
    muscles: 'Quads',
    steps: [
      'Knee joint lined up with the machine’s pivot, pad on lower shins.',
      'Straighten your legs, pause 1 second at the top.',
      'Lower slowly.',
    ],
    mistakes: ['Kicking the weight up', 'Lifting hips off the seat'],
  },
  'Seated Calf Raise': {
    muscles: 'Calves (soleus)',
    steps: [
      'Pad on your lower thighs, balls of feet on the platform.',
      'Lower heels for a deep stretch, then push up as high as possible.',
      'Pause at the top.',
    ],
    mistakes: ['Bouncing', 'Half reps'],
  },
  'Pallof Press': {
    muscles: 'Core (anti-rotation)',
    steps: [
      'Stand side-on to a cable at chest height, handle at your chest.',
      'Feet shoulder width, brace your abs.',
      'Press the handle straight out and hold 2 seconds. Don’t let it twist you.',
      'Bring it back. Do all reps, then switch sides.',
    ],
    mistakes: ['Standing too close (no tension)', 'Rotating toward the machine'],
  },
}

export const videoLink = (name: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(`${name} proper form`)}`

// ---- Warm-ups ----

export type WarmupKind = 'upper' | 'lower' | 'athletic'

export const WARMUPS: Record<WarmupKind, string[]> = {
  upper: [
    'Easy rowing machine or bike – 3 min',
    'Arm circles – 10 forward, 10 back',
    'Band pull-aparts (or light face pulls) – 15',
    'Push-ups – 10 (on a bench if needed)',
    'Light lat pulldown – 15',
  ],
  lower: [
    'Bike or incline walk – 3 min',
    'Bodyweight squats – 15',
    'Glute bridges – 15',
    'Leg swings – 10 per side (front-back and side-side)',
    'Walking lunges, no weight – 6 per leg',
  ],
  athletic: [
    'Easy jog or slow jump rope – 2 min',
    'Jumping jacks – 30',
    'Inchworm walkouts – 5',
    'Hip hinge with hands on hips – 10',
    'Dead bugs – 8 per side',
  ],
}

export function warmupKind(routineName: string): WarmupKind {
  const n = routineName.toLowerCase()
  if (n.includes('upper') || n.includes('push') || n.includes('pull') || n.includes('chest') || n.includes('back')) return 'upper'
  if (n.includes('lower') || n.includes('leg')) return 'lower'
  return 'athletic'
}

/** Ramp-up sets before the first heavy lift, rounded to 2.5 kg. */
export function warmupSets(working: number): string {
  if (working <= 0) return '2 light sets of 8–10 to practise the movement before your working sets.'
  const r = (x: number) => Math.max(0, Math.round(x / 2.5) * 2.5)
  const sets = [
    [0.5, 8],
    [0.7, 5],
    [0.85, 3],
  ]
    .map(([f, reps]) => [r(working * f), reps])
    .filter(([w], i, arr) => w > 0 && (i === 0 || w !== arr[i - 1][0]))
  return sets.map(([w, reps]) => `${w} kg × ${reps}`).join(', ')
}
