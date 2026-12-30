'use client';
import { useEffect, useState } from 'react';
import { AUDIENCES, AUDIENCE_NAMES, Club } from '@/lib/planning';
import PlanningGrid from './PlanningGrid';
import { field } from './ui';

export default function Planning() {
  const [clubs, setClubs] = useState<Club[]>();
  const [error, setError] = useState('');
  const [picked, setPicked] = useState('');
  const [audience, setAudience] = useState('');
  useEffect(() => {
    fetch('/api/clubs').then(r => r.json()).then(d => d.clubs ? setClubs(d.clubs) : setError(d.error)).catch(() => setError('Could not load the clubs.'));
  }, []);
  const club = clubs?.find(c => c.id === picked) ?? clubs?.[0];
  const sessions = club?.schedule.filter(s => !audience || s.audience === audience) ?? [];
  return (
    <section id="planning" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-24">
      <h2 className="text-3xl md:text-4xl">Club planning</h2>
      <p className="mt-2 text-mute">Choose a club and see its classes and availability for the week.</p>
      {!club ? <p role="status" className="mt-6 rounded-xl border border-line bg-card p-6 text-mute">
        {error || (clubs ? 'No club has published a planning yet.' : 'Loading…')}</p> : <>
        <div className="my-5 flex flex-col gap-3 sm:flex-row">
          <select aria-label="Club" className={field} value={club.id} onChange={e => setPicked(e.target.value)}>
            {clubs!.map(c => <option key={c.id} value={c.id}>{c.name} ({c.city})</option>)}
          </select>
          <select aria-label="Audience" className={field} value={audience} onChange={e => setAudience(e.target.value)}>
            <option value="">All classes</option>{AUDIENCES.map(a => <option key={a} value={a}>{AUDIENCE_NAMES[a]}</option>)}
          </select>
        </div>
        {club.address && <p className="mb-3 text-sm text-mute">{club.address}</p>}
        {sessions.length ? <PlanningGrid sessions={sessions} /> : <p className="text-mute">No classes of this type.</p>}
      </>}
    </section>
  );
}
