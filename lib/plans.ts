export type ExerciseItem = { _id?: string; name: string; muscles?: string; day: string; sets?: number; reps?: number; weightKg?: number; restSeconds?: number; notes?: string };
export type Meal = { _id?: string; name: string; time?: string; food: string; calories?: number };
export type Training = { title?: string; notes?: string; items: ExerciseItem[] };
export type Nutrition = { title?: string; instructions?: string; meals: Meal[] };
export const exerciseLine = (x: ExerciseItem) => [x.sets && x.reps ? `${x.sets} × ${x.reps}` : x.sets ? `${x.sets} sets` : x.reps ? `${x.reps} reps` : '',
  x.weightKg ? `${x.weightKg} kg` : '', x.restSeconds ? `${x.restSeconds} s rest` : ''].filter(Boolean).join(' · ');
