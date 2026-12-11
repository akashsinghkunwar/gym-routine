// Diet targets + an Indian non-veg meal plan scaled to the user's numbers.
// Nutrition values are typical approximations (home-style cooking, measured oil).

export type Sex = 'male' | 'female'
export type Goal = 'cut' | 'recomp' | 'gain'

export interface Profile {
  sex: Sex
  age: number
  heightCm: number
  weightKg: number
  goal: Goal
}

export interface Targets {
  kcal: number
  protein: number
  carbs: number
  fat: number
  maintenance: number
}

export const GOALS: Record<Goal, { label: string; desc: string; delta: number }> = {
  cut: { label: 'Lose fat', desc: 'Get lean and show definition (~0.3–0.5 kg/week)', delta: -450 },
  recomp: { label: 'Recomp', desc: 'Stay the same weight, swap fat for muscle', delta: -100 },
  gain: { label: 'Lean gain', desc: 'Add muscle slowly with minimal fat', delta: 250 },
}

/** Mifflin-St Jeor BMR × 1.55 (training 5 days/week + daily walking). */
export function targets(p: Profile): Targets {
  const bmr = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + (p.sex === 'male' ? 5 : -161)
  const maintenance = Math.round((bmr * 1.55) / 10) * 10
  const floor = p.sex === 'male' ? 1600 : 1300
  const kcal = Math.max(floor, Math.round((maintenance + GOALS[p.goal].delta) / 50) * 50)
  const protein = Math.round(p.weightKg * (p.goal === 'cut' ? 2 : 1.8))
  const fat = Math.round((kcal * 0.25) / 9)
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4))
  return { kcal, protein, carbs, fat, maintenance }
}

export interface Item {
  name: string
  qty: number
  unit: string
  kcal: number // per qty unit
  protein: number // per qty unit
}

export interface Meal {
  name: string
  time: string
  items: Item[]
  swaps: string[]
}

// Per-unit nutrition
const roti = (n: number): Item => ({ name: 'Roti (no ghee)', qty: n, unit: '', kcal: 110, protein: 3.5 })
const rice = (cups: number): Item => ({ name: 'Cooked rice', qty: cups, unit: 'cup', kcal: 195, protein: 4 })
const chicken = (g: number, how: string): Item => ({ name: `Chicken breast, ${how}`, qty: g, unit: 'g', kcal: 2.4, protein: 0.31 })

function basePlan(): Meal[] {
  return [
    {
      name: 'Breakfast',
      time: '8:00',
      items: [
        { name: 'Omelette: 2 whole eggs + 3 whites, 1 tsp oil, onion/tomato', qty: 1, unit: '', kcal: 240, protein: 23 },
        roti(2),
      ],
      swaps: [
        'Poha (1 plate) + 3 boiled eggs',
        'Oats 50 g in 250 ml milk + 1 scoop whey',
        '2 besan chilla + 200 g curd + 2 boiled eggs',
      ],
    },
    {
      name: 'Mid-morning',
      time: '11:00',
      items: [
        { name: 'Curd (toned)', qty: 200, unit: 'g', kcal: 0.6, protein: 0.035 },
        { name: 'Fruit (apple / guava / orange)', qty: 1, unit: '', kcal: 80, protein: 1 },
      ],
      swaps: ['Buttermilk + roasted chana 30 g', 'Sprouts chaat 1 bowl'],
    },
    {
      name: 'Lunch',
      time: '13:30',
      items: [
        rice(1),
        { name: 'Dal', qty: 1, unit: 'katori', kcal: 150, protein: 9 },
        chicken(120, 'home-style curry (1 tsp oil)'),
        { name: 'Salad (cucumber, onion, tomato)', qty: 1, unit: 'plate', kcal: 30, protein: 1 },
      ],
      swaps: [
        'Fish curry (150 g rohu/surmai) instead of chicken',
        'Egg curry (3 eggs) instead of chicken',
        '3 roti instead of rice',
      ],
    },
    {
      name: 'Pre-workout / evening',
      time: '17:00',
      items: [
        { name: 'Whey protein in water', qty: 1, unit: 'scoop', kcal: 120, protein: 24 },
        { name: 'Banana', qty: 1, unit: '', kcal: 105, protein: 1 },
      ],
      swaps: [
        'No whey? 4 boiled egg whites + 1 whole egg + banana',
        'Boiled chana chaat 1 cup + black coffee',
      ],
    },
    {
      name: 'Dinner',
      time: '20:30',
      items: [
        roti(2),
        chicken(150, 'tandoori / grilled'),
        { name: 'Sabzi (1 tsp oil)', qty: 1, unit: 'katori', kcal: 100, protein: 3 },
      ],
      swaps: [
        'Grilled fish 180 g instead of chicken',
        'Chicken tikka (no butter) + mint chutney',
        'Paneer bhurji 100 g + 3 egg whites (if no chicken)',
      ],
    },
  ]
}

const total = (meals: Meal[]) =>
  meals.reduce(
    (t, m) => {
      for (const i of m.items) {
        t.kcal += i.kcal * i.qty
        t.protein += i.protein * i.qty
      }
      return t
    },
    { kcal: 0, protein: 0 },
  )

/** Scale the base plan to the targets: chicken portions for protein, roti/rice for calories. */
export function mealPlan(t: Targets): { meals: Meal[]; kcal: number; protein: number } {
  const meals = basePlan()
  const find = (meal: string, prefix: string) =>
    meals.find((m) => m.name === meal)!.items.find((i) => i.name.startsWith(prefix))!

  // 1) Protein: scale chicken (base plan ≈ 170 g protein)
  const base = total(meals)
  const f = Math.min(1.4, Math.max(0.6, 1 + (t.protein - base.protein) / (0.31 * 270)))
  for (const meal of ['Lunch', 'Dinner']) {
    const c = find(meal, 'Chicken')
    c.qty = Math.round((c.qty * f) / 10) * 10
  }

  // 2) Calories: step carbs up/down, then add extras for big appetites
  const steps: { item: Item; step: number; min: number; max: number }[] = [
    { item: find('Dinner', 'Roti'), step: 1, min: 1, max: 4 },
    { item: find('Lunch', 'Cooked rice'), step: 0.5, min: 0.5, max: 2 },
    { item: find('Breakfast', 'Roti'), step: 1, min: 1, max: 3 },
    { item: find('Pre-workout / evening', 'Banana'), step: 1, min: 0, max: 1 },
  ]
  let guard = 0
  while (guard++ < 20) {
    const diff = t.kcal - total(meals).kcal
    if (Math.abs(diff) < 80) break
    const dir = diff > 0 ? 1 : -1
    const s = steps.find((x) => (dir > 0 ? x.item.qty < x.max : x.item.qty > x.min))
    if (!s) break
    s.item.qty += dir * s.step
    steps.push(steps.shift()!) // rotate so changes spread across meals
  }
  if (t.kcal - total(meals).kcal > 150) {
    meals[1].items.push({ name: 'Peanuts / almonds', qty: 30, unit: 'g', kcal: 5.8, protein: 0.24 })
  }
  if (t.kcal - total(meals).kcal > 150) {
    meals.push({
      name: 'Before bed',
      time: '22:00',
      items: [{ name: 'Toned milk', qty: 300, unit: 'ml', kcal: 0.6, protein: 0.033 }],
      swaps: ['200 g hung curd / Greek yogurt'],
    })
  }
  for (const m of meals) m.items = m.items.filter((i) => i.qty > 0)
  const tt = total(meals)
  return { meals, kcal: Math.round(tt.kcal), protein: Math.round(tt.protein) }
}

export const fmtItem = (i: Item) => {
  if (i.unit === 'g' || i.unit === 'ml') return `${i.name} – ${i.qty} ${i.unit}`
  if (i.unit === '') return i.qty === 1 && !i.name.startsWith('Roti') ? i.name : `${i.name} × ${i.qty}`
  return `${i.name} – ${i.qty} ${i.unit}`
}

export const DIET_RULES = [
  'Hit your protein every day. It keeps muscle while you lose fat.',
  'Measure oil: 1 tsp per dish. Ghee, butter, fried snacks and sweets are where most hidden calories come from.',
  'Drink 3+ litres of water. Chai/coffee: no sugar, or count it.',
  'Skip sugary drinks, juices, biscuits, namkeen. Fruit is fine.',
  'Eating out: tandoori/grilled chicken or fish, dal, roti, salad. Avoid butter chicken, biryani, naan.',
  '80/20 rule: stick to the plan most days. One relaxed meal a week is fine.',
]

/** Advice from weekly average weight change. */
export function weightAdvice(goal: Goal, weeklyChange: number | null): string {
  if (weeklyChange == null) return 'Weigh yourself in the morning after the toilet, 3+ times a week. Advice appears after 2 weeks.'
  const c = weeklyChange
  if (goal === 'cut') {
    if (c > -0.15) return `Down only ${Math.abs(c).toFixed(1)} kg/week. Cut 150 kcal (e.g. 1 roti less) or add 2k steps.`
    if (c < -0.8) return `Losing ${Math.abs(c).toFixed(1)} kg/week, which is too fast. Add 150 kcal so you keep muscle.`
    return `Losing ${Math.abs(c).toFixed(1)} kg/week. Perfect, keep going.`
  }
  if (goal === 'gain') {
    if (c < 0.1) return 'Weight not moving. Add 150 kcal (e.g. 1 roti or 30 g peanuts).'
    if (c > 0.4) return 'Gaining a bit fast. Drop 150 kcal to limit fat gain.'
    return `Gaining ${c.toFixed(1)} kg/week. Right on track.`
  }
  return Math.abs(c) < 0.25 ? 'Weight steady. Good for a recomp.' : 'Weight drifting. Adjust by 150 kcal.'
}
