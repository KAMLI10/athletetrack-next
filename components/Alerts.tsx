'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

type Item = { id: string; kind: string; body: string; read: boolean; at: string };
type Data = { unread: number; messages: number; items: Item[] };
const badge = (n: number) => n > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-accent px-1.5 text-[11px] font-bold leading-4 text-on">{n > 9 ? '9+' : n}</span>;

// Header icons: messages (athletes and coaches) and the notification bell.
export default function Alerts({ role, dashboard }: { role: string; dashboard: string }) {
  const [data, setData] = useState<Data>();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const load = useCallback(() => {
    if (!document.hidden) fetch('/api/notifications').then(r => r.ok ? r.json() : null).then(d => d && setData(d)).catch(() => {});
  }, []);
  useEffect(() => { setOpen(false); load(); const timer = setInterval(load, 10000); return () => clearInterval(timer); }, [load, pathname]);
  async function toggle() {
    setOpen(!open);
    if (!open && data?.unread) { await fetch('/api/notifications', { method: 'PATCH' }); setData(d => d && { ...d, unread: 0, messages: 0 }); }
    else if (open) load();
  }
  const icon = 'relative grid h-9 w-9 place-items-center rounded-full border border-line';
  return (<>
    {(role === 'athlete' || role === 'coach') && <Link href="/chat" aria-label={`Messages${data?.messages ? ', new messages' : ''}`} className={icon}>✉{badge(data?.messages ?? 0)}</Link>}
    <div onKeyDown={e => e.key === 'Escape' && setOpen(false)}>
      <button onClick={toggle} aria-expanded={open} aria-label={`Notifications${data?.unread ? `, ${data.unread} new` : ''}`} className={icon}>🔔{badge(data?.unread ?? 0)}</button>
      {open && <div className="rise absolute right-4 top-full z-10 max-h-96 w-[min(90vw,20rem)] overflow-y-auto rounded-xl border border-line bg-card p-2 shadow-xl">
        {!data ? <p className="p-3 text-sm text-mute">Loading…</p> : !data.items.length ? <p className="p-3 text-sm text-mute">No notifications yet.</p> :
          data.items.map(n => <Link key={n.id} href={n.kind === 'message' ? '/chat' : dashboard} onClick={() => setOpen(false)} className={`block rounded-lg px-3 py-2 text-sm hover:bg-bg ${n.read ? 'text-mute' : 'font-semibold'}`}>
            {n.body}<span className="block text-xs font-normal text-mute">{new Date(n.at).toLocaleString('en-GB', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
          </Link>)}
      </div>}
    </div>
  </>);
}
