'use client';
import { FormEvent, useState } from 'react';
import { Button, field } from './ui';

export default function ContactForm() {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const form = e.currentTarget; setBusy(true);
    const res = await fetch('/api/contact', { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(form))) }).catch(() => null);
    setNote(res?.ok ? 'Message received. Thank you.' : 'Message not sent. Check the fields and try again.');
    if (res?.ok) form.reset();
    setBusy(false);
  };
  return (
    <form onSubmit={send} className="grid gap-3">
      <input name="name" required maxLength={80} aria-label="Name" placeholder="Your name" className={field} />
      <input name="email" type="email" required aria-label="Email" placeholder="Your email" className={field} />
      <textarea name="message" required minLength={10} maxLength={2000} rows={4} aria-label="Message" placeholder="How can we help?" className={field} />
      <Button type="submit" disabled={busy}>Send message</Button>
      <p role="status" className="text-sm text-mute">{note}</p>
    </form>
  );
}
