'use client';
import { useEffect, useState } from 'react';
import { Button } from './ui';

type Member = { id: string; status: 'pending' | 'accepted'; name: string; email: string; role: string; userId: string; phone: string; age: number | null; coachId: string };

export default function Members() {
  const [list, setList] = useState<Member[]>();
  const [error, setError] = useState('');
  const load = () => fetch('/api/memberships').then(r => r.json())
    .then(d => d.memberships ? setList(d.memberships) : setError(d.error)).catch(() => setError('Could not reach the server.'));
  useEffect(() => { load(); }, []);
  const decide = async (id: string, status: 'accepted' | 'rejected') => {
    setError('');
    const res = await fetch(`/api/memberships/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) }).catch(() => null);
    if (!res?.ok) setError('Could not save your answer. Try again.');
    load();
  };
  const assign = async (athlete: string, coach: string) => {
    setError('');
    const res = await fetch('/api/coaching', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ athlete, coach: coach || null }) }).catch(() => null);
    if (!res?.ok) setError('Could not assign the coach. Try again.');
    await load();
  };
  const pending = list?.filter(m => m.status === 'pending') ?? [];
  const members = list?.filter(m => m.status === 'accepted') ?? [];
  const coaches = members.filter(m => m.role === 'coach');
  const who = (m: Member) => <span className="mr-auto"><b>{m.name}</b> <span className="rounded-full border border-accent px-2 py-0.5 text-xs capitalize text-accent">{m.role}</span> <span className="text-sm text-mute">{[m.email, m.phone, m.age !== null && `${m.age} years old`].filter(Boolean).join(' · ')}</span></span>;
  return (
    <section className="space-y-4">
      {error && <p role="alert" className="text-red-500">{error}</p>}
      <div className="rounded-xl border border-line bg-card p-4">
        <h2 className="mb-2 text-xl">Join requests ({pending.length})</h2>
        {!pending.length && <p className="text-mute">{list ? 'No requests waiting.' : 'Loading…'}</p>}
        {pending.map(m => <div key={m.id} className="flex flex-wrap items-center gap-3 border-t border-line py-3">{who(m)}
          <Button onClick={() => decide(m.id, 'accepted')}>Accept</Button>
          <button className="rounded-lg border border-line px-4 py-2" onClick={() => decide(m.id, 'rejected')}>Reject</button>
        </div>)}
      </div>
      <div className="rounded-xl border border-line bg-card p-4">
        <h2 className="mb-2 text-xl">Members ({members.length})</h2>
        {!members.length && <p className="text-mute">{list ? 'No members yet.' : 'Loading…'}</p>}
        {members.map(m => <div key={m.id} className="flex flex-wrap items-center gap-3 border-t border-line py-3">{who(m)}
          {m.role === 'athlete' && (coaches.length
            ? <select aria-label={`Coach for ${m.name}`} className="rounded-md border border-line bg-bg px-3 py-2" value={m.coachId} onChange={e => assign(m.userId, e.target.value)}>
                <option value="">No coach</option>{coaches.map(c => <option key={c.userId} value={c.userId}>Coach: {c.name}</option>)}
              </select>
            : <span className="text-sm text-mute">Accept a coach to assign one</span>)}
        </div>)}
      </div>
    </section>
  );
}
