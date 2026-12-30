'use client';
import { useEffect, useState } from 'react';
import { Club } from '@/lib/planning';
import { field } from './ui';

// Form field (name="facility") to choose a club by its name and location.
export default function ClubPicker() {
  const [clubs, setClubs] = useState<Club[]>();
  const [q, setQ] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    fetch('/api/clubs').then(r => r.json()).then(d => d.clubs ? setClubs(d.clubs) : setError(d.error)).catch(() => setError('Could not load the clubs.'));
  }, []);
  const label = (c: Club) => `${c.name} (${[c.address, c.city].filter(Boolean).join(', ')})`;
  const found = clubs?.filter(c => label(c).toLowerCase().includes(q.trim().toLowerCase())) ?? [];
  if (error) return <p role="alert" className="text-accent">{error}</p>;
  if (clubs && !clubs.length) return <p className="text-accent">No club is registered yet. A club must create its account first.</p>;
  return (
    <div className="grid gap-2">
      <label className="grid gap-1">Find your club
        <input className={field} placeholder="Type the club name or city" value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && e.preventDefault()} />
      </label>
      <label className="grid gap-1">Your club
        <select name="facility" required className={field} defaultValue="">
          <option value="" disabled>{!clubs ? 'Loading…' : found.length ? `Choose a club (${found.length})` : 'No club matches'}</option>
          {found.map(c => <option key={c.id} value={c.id}>{label(c)}</option>)}
        </select>
      </label>
    </div>
  );
}
