'use client';
import { useStore } from '@/components/store';
import { Card, Stat, Button } from '@/components/ui';

export default function Admin() {
  const { data, update } = useStore();
  const pending = data.facilities.filter(f => f.verified === false);
  return (<div className="grid gap-4">
    <h1 className="text-5xl">Administration</h1>
    <div className="grid gap-4 sm:grid-cols-2"><Stat label="Listed facilities" value={data.facilities.length - pending.length} /><Stat label="Waiting for verification" value={pending.length} /></div>
    <Card title="Facility verification">
      {!pending.length && <p className="text-mute">Nothing to verify. New club registrations appear here.</p>}
      {pending.map(f => <div key={f.id} className="flex flex-wrap items-center gap-3 border-b border-line py-3">
        <span className="mr-auto"><b>{f.name}</b> <span className="text-mute">{f.city}</span></span>
        <Button onClick={() => update({ facilities: data.facilities.map(x => x.id === f.id ? { ...x, verified: true } : x) })}>Approve</Button>
        <button className="underline" onClick={() => update({ facilities: data.facilities.filter(x => x.id !== f.id) })}>Reject</button>
      </div>)}
    </Card>
  </div>);
}
