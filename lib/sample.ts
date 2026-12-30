import type { Data } from '@/types';
// Sample data. Replace load() with fetch() calls when the backend is ready.
const sample: Data = {
  facilities: [
    { id: 1, name: 'Iron District', type: 'Gym', city: 'Bab Ezzouar', rating: 4.8, services: ['Weights', 'CrossFit'] },
    { id: 2, name: 'Blue Lane Aquatics', type: 'Pool', city: 'Hydra', rating: 4.6, services: ['Lessons', 'Lap swim'] },
    { id: 3, name: 'Forge Club', type: 'Gym', city: 'Kouba', rating: 4.3, services: ['Boxing', 'Weights'] },
  ],
  athletes: [
    { id: 1, name: 'Yacine B.', goal: 'Build strength', progress: 72, status: 'active', coach: 'Amine K.' },
    { id: 2, name: 'Lina M.', goal: 'Swim endurance', progress: 45, status: 'active', coach: 'Sara D.' },
    { id: 3, name: 'Riad T.', goal: 'Lose weight', progress: 0, status: 'pending' },
  ],
  coaches: ['Amine K.', 'Sara D.'],
  exercises: [
    { id: 1, name: 'Bench press', muscles: 'Chest, triceps', detail: '4 × 8, 60 kg, rest 90 s', done: true },
    { id: 2, name: 'Back squat', muscles: 'Quads, glutes', detail: '4 × 6, 80 kg, rest 120 s', done: false },
    { id: 3, name: 'Lat pulldown', muscles: 'Lats, biceps', detail: '3 × 12, 45 kg, rest 60 s', done: false },
  ],
  meals: [
    { name: 'Breakfast', food: 'Oats, yogurt, banana', kcal: 520 },
    { name: 'Lunch', food: 'Chicken, rice, salad', kcal: 710 },
    { name: 'Snack', food: 'Dates and almonds', kcal: 250 },
    { name: 'Dinner', food: 'Fish, potatoes, vegetables', kcal: 640 },
  ],
  reviews: [],
  messages: [{ from: 'coach', text: 'Keep your back neutral on squats today.' }],
};
export const load = (): Data => structuredClone(sample);

// TODO backend: POST the values to your registration endpoint. Nothing is stored yet.
export async function register(_role: string, _values: Record<string, string>): Promise<void> {}
