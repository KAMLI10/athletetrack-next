'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from './ui';
import Alerts from './Alerts';

type User = { name: string; role: string };
const LABEL: Record<string, string> = { athlete: 'Athlete', coach: 'Coach', director: 'Club', admin: 'Administrator' };
const roles = [['athlete', 'Athlete', 'Find a facility and follow your programme'], ['coach', 'Coach', 'Guide athletes and build their plans'], ['club', 'Sports club', 'Manage members, coaches and requests']];
const sections = [['home', 'Home'], ['gyms', 'Find nearby'], ['contact', 'Contact']];

export default function Header({ dark, toggle }: { dark: boolean; toggle: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [user, setUser] = useState<User | null>();
  const [menu, setMenu] = useState(false);
  const [nav, setNav] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    setMenu(false); setNav(false);
    const refresh = () => fetch('/api/auth/me').then(r => r.json()).then(d => setUser(d.user)).catch(() => setUser(null));
    refresh();
    const join = () => dialog.current?.showModal();
    window.addEventListener('join', join); window.addEventListener('profile', refresh);
    return () => { window.removeEventListener('join', join); window.removeEventListener('profile', refresh); };
  }, [pathname]);
  const logout = async () => { await fetch('/api/auth/logout', { method: 'POST' }); setUser(null); setMenu(false); router.push('/'); router.refresh(); };
  const dashboard = user && `/${user.role === 'director' ? 'club' : user.role}`;
  return (<>
    <header className="sticky top-0 z-20 border-b border-line bg-card/80 backdrop-blur">
      <nav onKeyDown={e => e.key === 'Escape' && setMenu(false)} className="relative mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-3">
        <Link href="/" className="mr-auto font-display text-xl font-bold">Athlete<span className="text-accent">Track</span></Link>
        <div className={`${nav ? 'flex' : 'hidden'} order-last w-full flex-col gap-3 text-sm md:order-none md:flex md:w-auto md:flex-row md:gap-6`}>
          {sections.map(([id, label]) => <Link key={id} href={`/#${id}`} onClick={() => setNav(false)} className="text-mute hover:text-ink">{label}</Link>)}
        </div>
        <button onClick={toggle} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} className="h-9 w-9 rounded-full border border-line">{dark ? '☀' : '☾'}</button>
        {user && <Alerts role={user.role} dashboard={dashboard!} />}
        {user ? <button onClick={() => setMenu(!menu)} aria-expanded={menu} className="flex items-center gap-2 text-left">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-accent font-semibold text-on">{user.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()}</span>
          <span className="hidden text-sm leading-tight sm:block"><b className="block">{user.name}</b><span className="text-mute">{LABEL[user.role]}</span></span>
        </button> : user === null && <><Link href="/login" className="text-sm font-medium">Log in</Link><Button onClick={() => dialog.current?.showModal()}>Join</Button></>}
        <button className="md:hidden" aria-label="Menu" aria-expanded={nav} onClick={() => setNav(!nav)}>☰</button>
        {menu && user && <div className="rise absolute right-4 top-full w-52 rounded-xl border border-line bg-card p-2 shadow-xl">
          <p className="border-b border-line px-3 py-2 text-sm"><b className="block">{user.name}</b><span className="text-mute">{LABEL[user.role]}</span></p>
          {[[dashboard!, 'My Dashboard'], ['/account', 'Settings']].map(([href, l]) => <Link key={l} href={href} onClick={() => setMenu(false)} className="block rounded-lg px-3 py-2 text-sm hover:bg-bg">{l}</Link>)}
          <button onClick={logout} className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-bg">Logout</button>
        </div>}
      </nav>
    </header>
    <dialog ref={dialog} aria-label="Choose your role" className="rise m-auto w-[min(92vw,28rem)] rounded-2xl border border-line bg-card p-6 text-ink backdrop:bg-black/70">
      <h2 className="mb-3 text-2xl">Join as</h2>
      {roles.map(([id, title, text]) => <Link key={id} href={`/join/${id}`} onClick={() => dialog.current?.close()} className="block border-b border-line py-4 hover:text-accent"><b className="block">{title} →</b><span className="text-sm text-mute">{text}</span></Link>)}
      <button className="mt-4 text-sm text-mute" onClick={() => dialog.current?.close()}>Close</button>
    </dialog>
  </>);
}
