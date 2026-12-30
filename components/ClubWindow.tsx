'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AUDIENCES, AUDIENCE_NAMES, Club } from '@/lib/planning';
import PlanningGrid from './PlanningGrid';
import { Button, field } from './ui';

export const Rating = ({ average, count }: Club['rating']) => (
  <span className="block text-sm">{count
    ? <><span className="text-amber-400">{'★'.repeat(Math.round(average))}{'☆'.repeat(5 - Math.round(average))}</span> {average.toFixed(1)} <span className="text-mute">({count})</span></>
    : <span className="text-mute">No ratings yet</span>}</span>
);

// Pop-up shown when a club is clicked: rating, weekly planning and the join button.
export default function ClubWindow({ club, onClose, reload }: { club?: Club; onClose: () => void; reload: () => unknown }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [role, setRole] = useState<string | null>(null);
  const [audience, setAudience] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const id = club?.id;

  useEffect(() => {
    if (!id) return dialog.current?.close();
    setError(''); setAudience(''); setRole(null);
    fetch('/api/auth/me').then(r => r.json()).then(d => setRole(d.user?.role ?? 'visitor')).catch(() => setRole('visitor'));
    reload();
    dialog.current?.showModal();
  }, [id]);

  const send = async (url: string, body: object) => {
    setBusy(true); setError('');
    try {
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (!res.ok) setError((await res.json()).error);
      else await reload();
    } catch { setError('Could not reach the server.'); }
    setBusy(false);
  };
  const sessions = club?.schedule.filter(s => !audience || s.audience === audience) ?? [];
  const status = club?.mine.status;

  return (
    <dialog ref={dialog} onClose={onClose} aria-label={club?.name} className="m-auto max-h-[90vh] w-[min(96vw,64rem)] overflow-y-auto rounded-2xl border border-line bg-bg p-5 text-ink backdrop:bg-black/70">
      {club && <>
        <div className="flex items-start justify-between gap-4">
          <div><h3 className="text-2xl">{club.name}</h3><p className="text-sm text-mute">{[club.address, club.city].filter(Boolean).join(', ')}</p><Rating {...club.rating} /></div>
          <button aria-label="Close" onClick={() => dialog.current?.close()} className="h-9 w-9 shrink-0 rounded-full border border-line">✕</button>
        </div>

        <div className="my-4 rounded-xl border border-line bg-card p-4">
          {role === null ? <p className="text-mute">Loading…</p>
            : role === 'visitor' ? <p>Want to join this club? <Link className="font-semibold text-accent underline" href="/login">Log in</Link> or <Link className="font-semibold text-accent underline" href="/join/athlete">create an athlete account</Link>.</p>
            : role !== 'athlete' && role !== 'coach' ? <p className="text-mute">Only athletes and coaches can join a club.</p>
            : status === 'accepted' ? <div className="flex flex-wrap items-center gap-3"><b className="text-emerald-500">✓ You are a member.</b>
                {role === 'athlete' && <><span className="text-sm text-mute">Your rating:</span>
                <span>{[1, 2, 3, 4, 5].map(n => <button key={n} disabled={busy} aria-label={`Rate ${n} out of 5`} onClick={() => send('/api/reviews', { facility: club.id, rating: n })} className="px-0.5 text-2xl text-amber-400">{n <= (club.mine.stars ?? 0) ? '★' : '☆'}</button>)}</span></>}</div>
            : status === 'pending' ? <p className="font-medium">Request sent. Waiting for the club to accept it.</p>
            : <><Button disabled={busy} onClick={() => send('/api/memberships', { facility: club.id })}>Join this gym</Button>
                {status === 'rejected' && <span className="ml-3 text-sm text-mute">Your last request was not accepted.</span>}</>}
          {error && <p role="alert" className="mt-2 text-sm text-red-500">{error}</p>}
        </div>

        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h4 className="text-lg">Weekly planning</h4>
          <select aria-label="Audience" className={`${field} sm:!w-48`} value={audience} onChange={e => setAudience(e.target.value)}>
            <option value="">All classes</option>{AUDIENCES.map(a => <option key={a} value={a}>{AUDIENCE_NAMES[a]}</option>)}
          </select>
        </div>
        {sessions.length ? <PlanningGrid sessions={sessions} />
          : <p className="text-mute">{club.schedule.length ? 'No classes of this type.' : 'This club has not published its planning yet.'}</p>}
      </>}
    </dialog>
  );
}
