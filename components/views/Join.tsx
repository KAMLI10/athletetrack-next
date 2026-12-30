'use client';
import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Card, Button, field } from '@/components/ui';
import ClubPicker from '@/components/ClubPicker';
import Fields from '@/components/Fields';
import { Input, contact, athleteFields, coachFields, clubKind } from '@/lib/fields';

const account: Input[] = [['name', 'Full name'], ['email', 'Email', 'email'], ['password', 'Password (8 characters or more)', 'password'], ...contact];
const forms: Record<string, { title: string; role: string; fields: Input[] }> = {
  athlete: { title: 'Athlete registration', role: 'athlete', fields: [...account, ...athleteFields] },
  coach: { title: 'Coach registration', role: 'coach', fields: [...account, ...coachFields] },
  club: { title: 'Gym or club registration', role: 'director', fields: [...account, ['facilityName', 'Club name'], clubKind, ['city', 'City'], ['address', 'Address of the club']] },
};

export default function Join() {
  const { role } = useParams<{ role: string }>();
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const form = forms[role];
  if (!form) return <p className="p-8">This page does not exist. <Link className="underline" href="/">Go home</Link></p>;
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true); setError('');
    const res = await fetch('/api/auth/register', { method: 'POST', // Empty optional boxes are not sent.
      body: JSON.stringify({ ...Object.fromEntries([...new FormData(e.currentTarget)].filter(([, v]) => String(v).trim())), role: form.role }) });
    const data = await res.json();
    if (res.ok) { router.push(data.redirect); router.refresh(); } else { setError(data.error); setBusy(false); }
  };
  return (
    <div className="mx-auto max-w-md px-4 py-12"><Card>
      <h1 className="mb-5 text-4xl">{form.title}</h1>
      <form onSubmit={submit} className="grid gap-4">
        <Fields fields={form.fields} />
        {form.role !== 'director' && <><ClubPicker /><p className="text-sm text-mute">Your account is activated after the club accepts your request.</p>
          <label className="flex gap-2 text-sm"><input type="checkbox" name="consent" required />
            <span>I agree that AthleteTrack stores this information. My health information is shown only to {form.role === 'athlete' ? 'my assigned coach' : 'me'}.</span></label></>}
        {error && <p role="alert" className="text-accent">{error}</p>}
        <Button type="submit" disabled={busy}>Create account</Button>
      </form>
    </Card></div>
  );
}
