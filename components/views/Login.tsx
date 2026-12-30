'use client';
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, Button, field } from '@/components/ui';

export default function Login() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true); setError('');
    const res = await fetch('/api/auth/login', { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))) });
    const data = await res.json();
    if (res.ok) { router.push(data.redirect); router.refresh(); } else { setError(data.error); setBusy(false); }
  };
  return (
    <div className="mx-auto max-w-md px-4 py-12"><Card>
      <h1 className="mb-4 text-4xl">Log in</h1>
      <form onSubmit={submit} className="grid gap-4">
        <label>Email<input name="email" type="email" required className={field} /></label>
        <label>Password<input name="password" type="password" required className={field} /></label>
        {error && <p role="alert" className="text-accent">{error}</p>}
        <Button type="submit" disabled={busy}>Log in</Button>
      </form>
    </Card></div>
  );
}
