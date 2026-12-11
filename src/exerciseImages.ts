// Start/finish photos per exercise, from free-exercise-db (github.com/yuhonas/free-exercise-db),
// released into the public domain under the Unlicense. Files live in public/exercises/.
export const EXERCISE_IMAGES: Record<string, string[]> = {
  "Barbell Bench Press": [
    "barbell-bench-press-0.jpg",
    "barbell-bench-press-1.jpg"
  ],
  "Lat Pulldown": [
    "lat-pulldown-0.jpg",
    "lat-pulldown-1.jpg"
  ],
  "Seated Dumbbell Shoulder Press": [
    "seated-dumbbell-shoulder-press-0.jpg",
    "seated-dumbbell-shoulder-press-1.jpg"
  ],
  "Seated Cable Row": [
    "seated-cable-row-0.jpg",
    "seated-cable-row-1.jpg"
  ],
  "Dumbbell Lateral Raise": [
    "dumbbell-lateral-raise-0.jpg",
    "dumbbell-lateral-raise-1.jpg"
  ],
  "Cable Triceps Pushdown": [
    "cable-triceps-pushdown-0.jpg",
    "cable-triceps-pushdown-1.jpg"
  ],
  "Hanging Knee Raise": [
    "hanging-knee-raise-0.jpg",
    "hanging-knee-raise-1.jpg"
  ],
  "Goblet Squat": [
    "goblet-squat-0.jpg",
    "goblet-squat-1.jpg"
  ],
  "Dumbbell Romanian Deadlift": [
    "dumbbell-romanian-deadlift-0.jpg",
    "dumbbell-romanian-deadlift-1.jpg"
  ],
  "Walking Lunge": [
    "walking-lunge-0.jpg",
    "walking-lunge-1.jpg"
  ],
  "Lying Leg Curl": [
    "lying-leg-curl-0.jpg",
    "lying-leg-curl-1.jpg"
  ],
  "Standing Calf Raise": [
    "standing-calf-raise-0.jpg",
    "standing-calf-raise-1.jpg"
  ],
  "Plank": [
    "plank-0.jpg",
    "plank-1.jpg"
  ],
  "Jump Rope": [
    "jump-rope-0.jpg",
    "jump-rope-1.jpg"
  ],
  "Kettlebell Swing": [
    "kettlebell-swing-0.jpg",
    "kettlebell-swing-1.jpg"
  ],
  "Push-up": [
    "push-up-0.jpg",
    "push-up-1.jpg"
  ],
  "Ab Wheel Rollout": [
    "ab-wheel-rollout-0.jpg",
    "ab-wheel-rollout-1.jpg"
  ],
  "Farmer’s Carry": [
    "farmers-carry-0.jpg",
    "farmers-carry-1.jpg"
  ],
  "Side Plank": [
    "side-plank-0.jpg",
    "side-plank-1.jpg"
  ],
  "Lying Leg Raise": [
    "lying-leg-raise-0.jpg",
    "lying-leg-raise-1.jpg"
  ],
  "Incline Dumbbell Press": [
    "incline-dumbbell-press-0.jpg",
    "incline-dumbbell-press-1.jpg"
  ],
  "Assisted Pull-up": [
    "assisted-pull-up-0.jpg",
    "assisted-pull-up-1.jpg"
  ],
  "Chest-Supported Dumbbell Row": [
    "chest-supported-dumbbell-row-0.jpg",
    "chest-supported-dumbbell-row-1.jpg"
  ],
  "Cable Face Pull": [
    "cable-face-pull-0.jpg",
    "cable-face-pull-1.jpg"
  ],
  "Dumbbell Biceps Curl": [
    "dumbbell-biceps-curl-0.jpg",
    "dumbbell-biceps-curl-1.jpg"
  ],
  "Cable Crunch": [
    "cable-crunch-0.jpg",
    "cable-crunch-1.jpg"
  ],
  "Leg Press": [
    "leg-press-0.jpg",
    "leg-press-1.jpg"
  ],
  "Barbell Hip Thrust": [
    "barbell-hip-thrust-0.jpg",
    "barbell-hip-thrust-1.jpg"
  ],
  "Bulgarian Split Squat": [
    "bulgarian-split-squat-0.jpg",
    "bulgarian-split-squat-1.jpg"
  ],
  "Leg Extension": [
    "leg-extension-0.jpg",
    "leg-extension-1.jpg"
  ],
  "Seated Calf Raise": [
    "seated-calf-raise-0.jpg",
    "seated-calf-raise-1.jpg"
  ],
  "Pallof Press": [
    "pallof-press-0.jpg",
    "pallof-press-1.jpg"
  ]
}

export const imageUrl = (file: string) => `${import.meta.env.BASE_URL}exercises/${file}`
