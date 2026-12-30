'use client';
import { FormEvent, useEffect, useState } from 'react';
import { DAYS, DAY_NAMES, AUDIENCES, AUDIENCE_NAMES, Session } from '@/lib/planning';
import PlanningGrid from './PlanningGrid';
import { Button, field } from './ui';

export default function PlanningEditor() {
  const [name, setName] = useState('');
  const [sessions, setSessions] = useState<Session[]>();
  const [status, setStatus] = useState('Loading…');
  const [busy, setBusy] = useState(false);

  // Keeps only the fields the API accepts (the database also adds an id to each class).
  const clean = (list: Session[]) => list.map(({ day, start, end, name, audience, full }) => ({ day, start, ...(end && { end }), name, audience, full }));
  const call = async (init?: RequestInit) => {
    setBusy(true);
    try {
      const res = await fetch('/api/schedule', init);
      const d = await res.json();
      if (!res.ok) { setStatus(d.error); return false; }
      setName(d.name); setSessions(d.schedule); setStatus(init ? 'Saved ✓' : '');
      return true;
    } catch { setStatus('Could not reach the server.'); return false; }
    finally { setBusy(false); }
  };
  useEffect(() => { call(); }, []);
  const save = (list: Session[]) => call({ method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ schedule: clean(list) }) });

  const add = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = Object.fromEntries(new FormData(form)) as unknown as Omit<Session, 'full'>;
    if (await save([...sessions!, { ...f, full: false }])) form.reset();
  };

  return (
    <section className="space-y-4">
      <div><h1 className="text-3xl">{name || 'Your club'}: weekly planning</h1><p className="text-mute">Visitors see this when they open your club in “Find nearby”.</p></div>
      <p role="status" className="text-sm text-accent">{status}</p>
      {sessions && <>
        <form onSubmit={add} className="grid gap-2 items-end sm:grid-cols-2 lg:grid-cols-[1fr_8rem_8rem_2fr_1fr_auto]">
          <select name="day" aria-label="Day" className={field}>{DAYS.map((d, i) => <option key={d} value={d}>{DAY_NAMES[i]}</option>)}</select>
          <label className="grid gap-1 text-xs text-mute">Starts<input name="start" type="time" required className={`${field} text-base text-ink`} /></label>
          <label className="grid gap-1 text-xs text-mute">Ends<input name="end" type="time" required className={`${field} text-base text-ink`} /></label>
          <input name="name" aria-label="Class name" placeholder="Class name (e.g. Boxing)" required maxLength={60} className={field} />
          <select name="audience" aria-label="Audience" className={field}>{AUDIENCES.map(a => <option key={a} value={a}>{AUDIENCE_NAMES[a]}</option>)}</select>
          <Button type="submit" disabled={busy}>Add class</Button>
        </form>
        {sessions.length ? <PlanningGrid sessions={sessions} actions={s => <span className="mt-1 flex gap-2 text-xs">
          <button disabled={busy} className="underline" onClick={() => save(sessions.map(x => x === s ? { ...x, full: !x.full } : x))}>{s.full ? 'Reopen' : 'Mark full'}</button>
          <button disabled={busy} className="underline" onClick={() => save(sessions.filter(x => x !== s))}>Delete</button>
        </span>} /> : <p className="text-mute">No classes yet. Add your first one above.</p>}
      </>}
    </section>
  );
}
