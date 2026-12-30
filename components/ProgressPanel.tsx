'use client';
import { FormEvent, useEffect, useState } from 'react';
import { Chart } from './Charts';
import { Button, Card, field } from './ui';

const FEEL = ['Very easy', 'Easy', 'Just right', 'Hard', 'Too hard'];
const localDate = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
type Data = { days: { day: string; exercises: number; meals: number }[]; weights: { day: string; value: number }[]; feedback: { id: string; day: string; rating: number; comment?: string; reply?: string }[] };

// Without "athlete": the athlete's own results, with forms. With "athlete": what the coach sees.
export default function ProgressPanel({ athlete, version }: { athlete?: string; version?: number }) {
  const [data, setData] = useState<Data>();
  const [status, setStatus] = useState('');
  const load = () => fetch(`/api/progress?today=${localDate()}${athlete ? `&athlete=${athlete}` : ''}`).then(r => r.json())
    .then(d => d.error ? setStatus(d.error) : setData(d)).catch(() => setStatus('Could not reach the server.'));
  // A short delay lets a tick reach the database before the charts are read again.
  useEffect(() => { const t = setTimeout(load, 500); return () => clearTimeout(t); }, [athlete, version]);

  const send = async (method: string, body: object) => {
    setStatus('Saving…');
    const res = await fetch('/api/progress', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
    setStatus(res?.ok ? 'Saved ✓' : ((await res?.json().catch(() => null))?.error ?? 'Could not reach the server.'));
    if (res?.ok) await load();
    return Boolean(res?.ok);
  };
  const submit = (make: (d: FormData) => [string, object]) => async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const form = e.currentTarget;
    if (await send(...make(new FormData(form)))) form.reset();
  };
  if (!data) return <p role="status" className="text-mute">{status || 'Loading progress…'}</p>;
  const today = data.feedback.find(f => f.day === localDate());
  const ticked = data.days.some(d => d.exercises || d.meals);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <Card title="Progress">
        {ticked ? <div className="space-y-4">
          <Chart title="Exercises done, last 14 days" unit="done" kind="bars" points={data.days.map(d => ({ day: d.day, value: d.exercises }))} />
          <Chart title="Meals followed, last 14 days" unit="done" kind="bars" points={data.days.map(d => ({ day: d.day, value: d.meals }))} />
        </div> : <p className="mb-4 text-mute">The charts appear when exercises or meals are ticked.</p>}
        <div className="mt-4"><Chart title="Weight (kg)" unit="kg" kind="line" points={data.weights} /></div>
        {!athlete && <form className="mt-3 flex gap-2" onSubmit={submit(d => ['POST', { day: localDate(), weightKg: Number(d.get('weight')) }])}>
          <input name="weight" type="number" step="0.1" min={20} max={300} required aria-label="Today's weight in kg" placeholder="Today’s weight (kg)" className={`${field} min-w-0`} />
          <Button type="submit" className="whitespace-nowrap">Save weight</Button>
        </form>}
      </Card>
      <Card title={athlete ? 'Feedback from your athlete' : 'Feedback to my coach'}>
        <p role="status" className="mb-2 text-sm text-accent">{status}</p>
        {!athlete && <form className="mb-4 grid gap-2" onSubmit={submit(d => ['POST', { day: localDate(), rating: Number(d.get('rating')), comment: String(d.get('comment')) }])}>
          <select name="rating" required aria-label="How was your session?" defaultValue="" className={field}>
            <option value="" disabled>How was your session today?</option>{FEEL.map((f, i) => <option key={f} value={i + 1}>{f}</option>)}
          </select>
          <textarea name="comment" aria-label="Comment" maxLength={500} rows={2} placeholder="Pain, tiredness, questions…" className={field} />
          <Button type="submit">{today ? 'Replace today’s feedback' : 'Send to my coach'}</Button>
        </form>}
        {!data.feedback.length && <p className="text-mute">No feedback yet.</p>}
        {data.feedback.map(f => <div key={f.id} className="border-t border-line py-3">
          <p><b>{FEEL[f.rating - 1]}</b> <span className="text-sm text-mute">{f.day.split('-').reverse().join('/')}</span></p>
          {f.comment && <p className="text-sm">{f.comment}</p>}
          {f.reply && <p className="mt-1 text-sm text-accent"><b>Coach:</b> {f.reply}</p>}
          {athlete && !f.reply && <form className="mt-2 flex gap-2" onSubmit={submit(d => ['PATCH', { id: f.id, reply: String(d.get('reply')) }])}>
            <input name="reply" required maxLength={500} aria-label="Answer" placeholder="Answer your athlete" className={field} /><Button type="submit">Reply</Button>
          </form>}
        </div>)}
      </Card>
    </div>
  );
}
