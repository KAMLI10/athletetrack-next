'use client';
import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Club } from '@/lib/planning';
import ClubPicker from './ClubPicker';
import { Button, Card } from './ui';

// Shown to an athlete or coach until a club accepts them.
export default function Waiting() {
  const router = useRouter();
  const [asked, setAsked] = useState<Club[]>();
  const [error, setError] = useState('');
  const load = () => fetch('/api/clubs').then(r => r.json()).then(d => setAsked((d.clubs as Club[]).filter(c => c.mine.status)))
    .catch(() => setError('Could not reach the server.'));
  useEffect(() => { load(); }, []);
  const pending = asked?.filter(c => c.mine.status === 'pending') ?? [];

  const ask = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setError('');
    const res = await fetch('/api/memberships', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))) }).catch(() => null);
    if (!res?.ok) setError('Could not send the request. Try again.');
    load();
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12"><Card>
      {pending.length ? <>
        <h1 className="text-2xl">Waiting for your club</h1>
        <p className="mt-2 text-mute">Your request was sent to {pending.map(c => `${c.name} (${c.city})`).join(', ')}. Your dashboard opens when the club accepts it.</p>
        <Button className="mt-5" onClick={() => { load(); router.refresh(); }}>Check again</Button>
      </> : !asked ? <p className="text-mute">Loading…</p> : <>
        <h1 className="text-2xl">Choose your club</h1>
        <p className="mb-4 mt-2 text-mute">{asked.some(c => c.mine.status === 'rejected') ? 'Your last request was not accepted. You can choose a club again.' : 'Your dashboard opens after a club accepts you.'}</p>
        <form onSubmit={ask} className="grid gap-4"><ClubPicker /><Button type="submit">Send request</Button></form>
      </>}
      {error && <p role="alert" className="mt-3 text-accent">{error}</p>}
    </Card></div>
  );
}
