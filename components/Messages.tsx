'use client';
import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Button, Card, field } from './ui';

type Contact = { id: string; name: string; unread: number };
type Msg = { id: string; body: string; mine: boolean; at: string };
const EVERY = 4000; // New messages are checked every 4 seconds.

export default function Messages({ coach }: { coach: boolean }) {
  const [contacts, setContacts] = useState<Contact[]>();
  const [active, setActive] = useState('');
  const [messages, setMessages] = useState<Msg[]>();
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const current = useRef('');
  current.current = active;

  const load = useCallback(async () => {
    if (document.hidden) return;
    try {
      const id = current.current;
      if (id) {
        const res = await fetch(`/api/chat?with=${id}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        if (current.current === id) setMessages(data.messages); // Ignore an answer for a chat that was left.
      }
      const res = await fetch('/api/chat');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setContacts(data.contacts);
      if (!current.current && data.contacts.length === 1) setActive(data.contacts[0].id);
      setError('');
    } catch (e) { setError((e as Error).message || 'Could not load the messages.'); }
  }, []);
  useEffect(() => { load(); const timer = setInterval(load, EVERY); return () => clearInterval(timer); }, [load]);
  useEffect(() => { setMessages(undefined); setText(''); if (active) load(); }, [active, load]);
  const last = messages?.at(-1)?.id;
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [last]);

  async function send(e: FormEvent) {
    e.preventDefault();
    if (!text.trim() || busy) return;
    setBusy(true);
    const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ with: active, body: text.trim() }) }).catch(() => null);
    setBusy(false);
    if (!res?.ok) return setError((await res?.json().catch(() => null))?.error ?? 'The message was not sent. Try again.');
    setText(''); load();
  }

  const name = contacts?.find(c => c.id === active)?.name;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[16rem_minmax(0,1fr)]">
      <Card title={coach ? 'My athletes' : 'My coach'}>
        {!contacts ? <p className="text-mute">Loading…</p> : !contacts.length ? <p className="text-mute">{coach ? 'No athlete is assigned to you yet.' : 'Your club has not given you a coach yet.'}</p> :
          contacts.map(c => <button key={c.id} onClick={() => setActive(c.id)} aria-pressed={c.id === active} className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left ${c.id === active ? 'bg-accent text-on' : 'hover:bg-bg'}`}>
            <span className="truncate">{c.name}</span>{c.unread > 0 && c.id !== active && <span className="rounded-full bg-accent px-2 text-xs font-bold text-on">{c.unread}</span>}
          </button>)}
      </Card>
      <Card title={name ?? 'Messages'}>
        {error && <p role="alert" className="mb-2 text-sm text-red-500">{error}</p>}
        {!active ? <p className="text-mute">Choose a person to start talking.</p> : <>
          <div ref={box} className="mb-3 flex h-[50vh] flex-col gap-2 overflow-y-auto">
            {!messages ? <p className="text-mute">Loading…</p> : !messages.length ? <p className="text-mute">No messages yet. Say hello.</p> :
              messages.map(m => <div key={m.id} className={`max-w-[80%] rounded-2xl px-3 py-2 ${m.mine ? 'self-end bg-accent text-on' : 'self-start bg-line'}`}>
                <p className="whitespace-pre-wrap break-words">{m.body}</p>
                <p className="text-right text-[11px] opacity-70">{new Date(m.at).toLocaleString('en-GB', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</p>
              </div>)}
          </div>
          <form onSubmit={send} className="flex gap-2">
            <input aria-label="Message" placeholder="Write a message…" maxLength={2000} className={`${field} min-w-0`} value={text} onChange={e => setText(e.target.value)} />
            <Button disabled={busy || !text.trim()}>Send</Button>
          </form>
        </>}
      </Card>
    </div>
  );
}
