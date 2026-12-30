'use client';
import { useEffect, useState } from 'react';
import { DAYS, DAY_NAMES } from '@/lib/planning';
import { Training, Nutrition, exerciseLine } from '@/lib/plans';
import Muscles from './Muscles';
import { Bar, Card } from './ui';
import ProgressPanel from './ProgressPanel';

// The athlete's own date (not the server's), written as 2026-12-31.
const localDate = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

export default function MyPlan() {
  const [plan, setPlan] = useState<{ training: Training | null; nutrition: Nutrition | null; done: string[] }>();
  const [day, setDay] = useState(0);
  const [today, setToday] = useState(0);
  const [status, setStatus] = useState('');
  const load = () => fetch(`/api/my-plan?day=${localDate()}`).then(r => r.json()).then(d => d.error ? setStatus(d.error) : setPlan(d)).catch(() => setStatus('Could not reach the server.'));
  useEffect(() => { const t = (new Date().getDay() + 6) % 7; setDay(t); setToday(t); load(); }, []);

  const tick = async (kind: 'workout' | 'meal', item: string, done: boolean) => {
    setStatus('');
    setPlan(p => p && { ...p, done: done ? [...p.done, item] : p.done.filter(x => x !== item) });
    const res = await fetch('/api/done', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, item, done, day: localDate() }) }).catch(() => null);
    if (!res?.ok) { setStatus('Not saved. Try again.'); load(); }
  };
  if (!plan) return <p role="status" className="text-mute">{status || 'Loading your plan…'}</p>;

  const all = plan.training?.items ?? [];
  const list = all.filter(x => x.day === DAYS[day]);
  const todays = all.filter(x => x.day === DAYS[today]);
  const meals = plan.nutrition?.meals ?? [];
  const count = (ids: (string | undefined)[]) => ids.filter(i => plan.done.includes(i!)).length;
  const box = 'mt-1 h-5 w-5 shrink-0 accent-[rgb(var(--accent))]';

  return (
    <section className="space-y-4">
      <h2 className="text-3xl">{plan.training?.title || 'My plan'}</h2>
      {plan.training?.notes && <p className="rounded-xl border border-line bg-card p-4"><b>From your coach:</b> {plan.training.notes}</p>}
      <p role="status" className="text-sm text-accent">{status}</p>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card title="Training">
          {todays.length > 0 && <div className="mb-3"><p className="mb-1 text-sm">Today: {count(todays.map(x => x._id))} of {todays.length} done</p><Bar value={(count(todays.map(x => x._id)) / todays.length) * 100} /></div>}
          <div className="mb-2 flex gap-1 overflow-x-auto pb-1">{DAY_NAMES.map((n, i) => <button key={n} aria-pressed={day === i} onClick={() => setDay(i)}
            className={`rounded-md border px-3 py-1 text-sm ${day === i ? 'border-accent bg-accent text-on' : 'border-line text-mute'}`}>{n.slice(0, 3)}</button>)}</div>
          {!list.length && <p className="py-3 text-mute">{all.length ? 'Rest day: nothing planned.' : 'Your coach has not added exercises yet.'}</p>}
          {list.map(x => <label key={x._id} className="flex gap-3 border-b border-line py-3">
            <input type="checkbox" className={box} disabled={day !== today} checked={day === today && plan.done.includes(x._id!)} onChange={e => tick('workout', x._id!, e.target.checked)} />
            <span><b>{x.name}</b><span className="block text-sm">{exerciseLine(x)}</span><span className="block text-sm text-mute">{[x.muscles, x.notes].filter(Boolean).join(' · ')}</span></span>
          </label>)}
          {day !== today && list.length > 0 && <p className="mt-2 text-xs text-mute">You can tick exercises on their day only.</p>}
          {list.some(x => x.muscles) && <div className="mt-4"><Muscles text={list.map(x => x.muscles ?? '').join(' ')} /></div>}
        </Card>
        <Card title="Nutrition">
          {plan.nutrition?.instructions && <p className="mb-2">{plan.nutrition.instructions}</p>}
          {!meals.length && <p className="text-mute">Your coach has not added meals yet.</p>}
          {meals.length > 0 && <p className="text-sm">Today: {count(meals.map(m => m._id))} of {meals.length} meals</p>}
          {meals.map(m => <label key={m._id} className="flex gap-3 border-b border-line py-3">
            <input type="checkbox" className={box} checked={plan.done.includes(m._id!)} onChange={e => tick('meal', m._id!, e.target.checked)} />
            <span className="flex-1"><b>{m.name}</b> <span className="text-sm text-mute">{m.time}</span><span className="block text-sm text-mute">{m.food}</span></span>
            {m.calories ? <span className="text-sm">{m.calories} kcal</span> : null}
          </label>)}
        </Card>
      </div>
      {/* The key makes the charts reload after something is ticked. */}
      <ProgressPanel version={plan.done.length} />
    </section>
  );
}
