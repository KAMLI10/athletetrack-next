'use client';
import { FormEvent, useState } from 'react';
import { Button, Card, field } from '@/components/ui';
import Fields from '@/components/Fields';
import { Input, contact, athleteFields, coachFields, clubKind } from '@/lib/fields';

const details: Record<string, Input[]> = {
  athlete: athleteFields, coach: coachFields,
  director: [['facilityName', 'Club name'], clubKind, ['city', 'City']],
  admin: [],
};

export default function Account({ role, email, values }: { role: string; email: string; values: Record<string, string> }) {
  const [note, setNote] = useState<{ where: string; text: string }>();
  const send = async (method: string, body: object) => {
    const res = await fetch('/api/profile', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
    return res?.ok ? '' : ((await res?.json().catch(() => null))?.error ?? 'Could not reach the server.');
  };
  const message = (where: string) => note?.where === where && <p role="status" className="text-sm text-accent">{note.text}</p>;
  const read = (form: HTMLFormElement) => Object.fromEntries(new FormData(form)) as Record<string, string>;

  const saveDetails = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Empty boxes are left as they were, except "health", which can be cleared.
    const body = Object.fromEntries(Object.entries(read(e.currentTarget)).filter(([k, v]) => k === 'health' || v.trim()));
    const error = await send('PATCH', body);
    setNote({ where: 'details', text: error || 'Saved ✓' });
    if (!error) window.dispatchEvent(new Event('profile'));
  };
  const savePassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const form = e.currentTarget;
    const error = await send('PATCH', read(form));
    setNote({ where: 'password', text: error || 'Password changed ✓' });
    if (!error) form.reset();
  };
  const remove = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const form = e.currentTarget;
    if (!window.confirm('Delete your account for ever? This cannot be undone.')) return;
    const error = await send('DELETE', read(form));
    if (error) setNote({ where: 'delete', text: error });
    else window.location.href = '/';
  };
  const theme = (detail: string) => window.dispatchEvent(new CustomEvent('theme', { detail }));
  // Accounts created before these questions existed can save without answering all of them.
  const optional = (list: Input[]): Input[] => list.map(([k, l, t, o]) => [k, l, t, o || values[k] === undefined]);

  return (<div className={`as-${role === 'director' ? 'club' : role} mx-auto grid max-w-xl gap-4`}>
    <h1 className="text-3xl">Settings</h1>
    <Card title={role === 'director' ? 'My details and my club' : 'My details'}>
      <form onSubmit={saveDetails} className="grid gap-3">
        <label className="grid gap-1">Email<input value={email} disabled className={`${field} opacity-60`} /></label>
        <Fields fields={[['name', 'Full name'], ...optional([...contact, ...(details[role] ?? [])])]} values={values} />
        {message('details')}<Button type="submit">Save changes</Button>
      </form>
    </Card>
    <Card title="Appearance">
      <div className="flex gap-2">{['dark', 'light'].map(t => <button key={t} type="button" onClick={() => theme(t)} className="flex-1 rounded-lg border border-line px-4 py-2 capitalize hover:border-accent">{t === 'dark' ? '☾' : '☀'} {t} mode</button>)}</div>
    </Card>
    <Card title="Password">
      <form onSubmit={savePassword} className="grid gap-3">
        <label className="grid gap-1">Current password<input name="current" type="password" required className={field} /></label>
        <label className="grid gap-1">New password<input name="password" type="password" required minLength={8} className={field} /></label>
        {message('password')}<Button type="submit">Change password</Button>
      </form>
    </Card>
    {role !== 'admin' && <Card title="Delete account">
      <p className="mb-3 text-sm text-mute">{role === 'director' ? 'This also deletes your club, its planning, members and ratings.' : 'This also removes your club membership, coaching link and ratings.'}</p>
      <form onSubmit={remove} className="grid gap-3">
        <label className="grid gap-1">Your password<input name="current" type="password" required className={field} /></label>
        {message('delete')}<button type="submit" className="rounded-lg border border-red-500 px-4 py-2 font-semibold text-red-500">Delete my account</button>
      </form>
    </Card>}
  </div>);
}
