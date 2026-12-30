'use client';
import { FormEvent, useEffect, useState } from 'react';
import { DAYS, DAY_NAMES } from '@/lib/planning';
import { EXERCISES } from '@/lib/exercises';
import { ExerciseItem, Meal, Training, Nutrition, exerciseLine } from '@/lib/plans';
import { Button, Card, field } from './ui';
import ProgressPanel from './ProgressPanel';

// Text boxes become a clean object: empty values are left out, number boxes become numbers.
const read = (form: HTMLFormElement, numbers: string[]) => Object.fromEntries([...new FormData(form)]
  .map(([k, v]) => [k, String(v).trim()]).filter(([, v]) => v).map(([k, v]) => [k, numbers.includes(k as string) ? Number(v) : v]));
// The database adds fields we must not send back.
const items = (list: ExerciseItem[]) => list.map(({ _id, name, muscles, day, sets, reps, weightKg, restSeconds, notes }) => ({ _id, name, muscles, day, sets, reps, weightKg, restSeconds, notes }));
const meals = (list: Meal[]) => list.map(({ _id, name, time, food, calories }) => ({ _id, name, time, food, calories }));

export default function Programmes() {
  const [athletes, setAthletes] = useState<{ id: string; name: string }[]>();
  const [athlete, setAthlete] = useState('');
  const [training, setTraining] = useState<Training>({ items: [] });
  const [nutrition, setNutrition] = useState<Nutrition>({ meals: [] });
  const [times, setTimes] = useState<Record<string, number>>({});
  const [loaded, setLoaded] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch('/api/programs').then(r => r.json()).then(d => { if (d.error) return setStatus(d.error); setAthletes(d.athletes); setAthlete(d.athletes[0]?.id ?? ''); })
      .catch(() => setStatus('Could not reach the server.'));
  }, []);
  useEffect(() => {
    if (!athlete) return;
    let old = false;
    setLoaded(''); setStatus('');
    fetch(`/api/programs?athlete=${athlete}`).then(r => r.json()).then(d => {
      if (old) return;
      if (d.error) return setStatus(d.error);
      setTraining(d.training ?? { items: [] }); setNutrition(d.nutrition ?? { meals: [] }); setTimes(d.times); setLoaded(athlete);
    }).catch(() => setStatus('Could not reach the server.'));
    return () => { old = true; };
  }, [athlete]);

  const save = async (body: object) => {
    setBusy(true); setStatus('Saving…');
    try {
      const res = await fetch('/api/programs', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ athlete, ...body }) });
      const d = await res.json();
      if (!res.ok) { setStatus(d.error); return false; }
      if ('meals' in body) setNutrition(d.saved); else setTraining(d.saved);
      setStatus('Saved ✓'); return true;
    } catch { setStatus('Could not reach the server.'); return false; }
    finally { setBusy(false); }
  };
  const saveTraining = (list: ExerciseItem[], extra: Partial<Training> = {}) =>
    save({ title: training.title ?? '', notes: training.notes ?? '', ...extra, items: items(list) });
  const saveNutrition = (list: Meal[], extra: Partial<Nutrition> = {}) =>
    save({ title: nutrition.title ?? '', instructions: nutrition.instructions ?? '', ...extra, meals: meals(list) });

  const addExercise = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const form = e.currentTarget;
    const x = read(form, ['sets', 'reps', 'weightKg', 'restSeconds']) as unknown as ExerciseItem;
    if (await saveTraining([...training.items, { ...x, muscles: x.muscles ?? EXERCISES[x.name] }])) form.reset();
  };
  const addMeal = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const form = e.currentTarget;
    if (await saveNutrition([...nutrition.meals, read(form, ['calories']) as unknown as Meal])) form.reset();
  };
  const saveNotes = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    saveTraining(training.items, { title: String(d.get('title')), notes: String(d.get('notes')) });
  };
  const done = (id?: string) => <span className="text-xs text-emerald-500">Done {times[id ?? ''] ?? 0}× in 7 days</span>;

  return (
    <section className="space-y-4">
      <h2 className="text-3xl">Plans</h2>
      {athletes && !athletes.length && <p className="text-mute">When your club assigns you an athlete, you can write their plan here.</p>}
      {athletes && athletes.length > 0 && <label className="block max-w-sm">Athlete
        <select className={field} value={athlete} onChange={e => setAthlete(e.target.value)}>{athletes.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
      </label>}
      <p role="status" className="text-sm text-accent">{status}</p>
      {athlete && loaded === athlete && <div key={athlete} className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card title="Training">
          <form onSubmit={saveNotes} className="mb-4 grid gap-2">
            <input name="title" aria-label="Plan title" placeholder="Plan title (e.g. Month 1: strength)" maxLength={100} defaultValue={training.title} className={field} />
            <textarea name="notes" aria-label="Coach notes" placeholder="Advice for your athlete" maxLength={2000} rows={2} defaultValue={training.notes} className={field} />
            <button type="submit" disabled={busy} className="justify-self-start text-sm font-medium text-accent underline">Save title and advice</button>
          </form>
          <form onSubmit={addExercise} className="grid grid-cols-2 gap-2">
            <select name="day" aria-label="Day" className={field}>{DAYS.map((d, i) => <option key={d} value={d}>{DAY_NAMES[i]}</option>)}</select>
            <input name="name" aria-label="Exercise" list="exercises" required maxLength={100} placeholder="Exercise" className={field} />
            <datalist id="exercises">{Object.keys(EXERCISES).map(n => <option key={n} value={n} />)}</datalist>
            <input name="sets" aria-label="Sets" type="number" min={0} placeholder="Sets" className={field} />
            <input name="reps" aria-label="Reps" type="number" min={0} placeholder="Reps" className={field} />
            <input name="weightKg" aria-label="Weight in kg" type="number" min={0} step="0.5" placeholder="Weight (kg)" className={field} />
            <input name="restSeconds" aria-label="Rest in seconds" type="number" min={0} placeholder="Rest (seconds)" className={field} />
            <input name="notes" aria-label="Note" maxLength={300} placeholder="Note (optional)" className={`${field} col-span-2`} />
            <Button type="submit" disabled={busy} className="col-span-2">Add exercise</Button>
          </form>
          {!training.items.length && <p className="mt-4 text-mute">No exercises yet.</p>}
          {DAYS.map((d, i) => { const list = training.items.filter(x => x.day === d); return list.length ? <div key={d} className="mt-4">
            <h4 className="font-semibold text-accent">{DAY_NAMES[i]}</h4>
            {list.map(x => <div key={x._id} className="flex items-start justify-between gap-3 border-b border-line py-2">
              <span><b>{x.name}</b><span className="block text-sm text-mute">{[exerciseLine(x), x.muscles, x.notes].filter(Boolean).join(' · ')}</span>{done(x._id)}</span>
              <button disabled={busy} className="text-sm underline" onClick={() => saveTraining(training.items.filter(y => y !== x))}>Delete</button>
            </div>)}
          </div> : null; })}
        </Card>
        <Card title="Nutrition (every day)">
          <form onSubmit={addMeal} className="grid grid-cols-2 gap-2">
            <input name="name" aria-label="Meal" required maxLength={60} placeholder="Meal (e.g. Breakfast)" className={field} />
            <input name="time" aria-label="Meal time" type="time" className={field} />
            <input name="food" aria-label="Food and quantity" required maxLength={300} placeholder="Food and quantity" className={`${field} col-span-2`} />
            <input name="calories" aria-label="Calories" type="number" min={0} placeholder="Calories (optional)" className={`${field} col-span-2`} />
            <Button type="submit" disabled={busy} className="col-span-2">Add meal</Button>
          </form>
          {!nutrition.meals.length && <p className="mt-4 text-mute">No meals yet.</p>}
          {nutrition.meals.map(m => <div key={m._id} className="flex items-start justify-between gap-3 border-b border-line py-2">
            <span><b>{m.name}</b> <span className="text-sm text-mute">{m.time}</span><span className="block text-sm text-mute">{m.food}{m.calories ? ` · ${m.calories} kcal` : ''}</span>{done(m._id)}</span>
            <button disabled={busy} className="text-sm underline" onClick={() => saveNutrition(nutrition.meals.filter(y => y !== m))}>Delete</button>
          </div>)}
        </Card>
        <div className="lg:col-span-2"><ProgressPanel athlete={athlete} /></div>
      </div>}
    </section>
  );
}
