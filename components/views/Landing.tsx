'use client';
import Discover from '@/components/Discover';
import ContactForm from '@/components/ContactForm';
import { Button } from '@/components/ui';
import { contact } from '@/lib/site';
import Link from 'next/link';

const ROLES = [
  { title: 'Athlete', color: '#dec69c', href: '/join/athlete', cta: 'Join as athlete', points: ['Follow your training and nutrition plan', 'Track your progress'] },
  { title: 'Coach', color: '#ef4444', href: '/join/coach', cta: 'Join as coach', points: ['Build programmes for your athletes', 'Review feedback and chat'] },
  { title: 'Club', color: '#fb8c28', href: '/join/club', cta: 'Register your club', points: ['Accept and manage your coaches and athletes', 'Publish your weekly class planning'] },
];

export default function Landing() {
  const links = [contact.phone && ['Phone', contact.phone, `tel:${contact.phone}`], contact.email && ['Email', contact.email, `mailto:${contact.email}`],
    contact.instagram && ['Instagram', `@${contact.instagram}`, `https://instagram.com/${contact.instagram}`]].filter(Boolean) as string[][];
  return (<>
    <section id="home" className="relative isolate flex min-h-[calc(100svh-4rem)] items-center justify-center overflow-hidden bg-black text-center text-white">
      {/* Version A: two bright photos split by a diagonal line. */}
      <div aria-hidden className="absolute inset-0 -z-20 bg-cover bg-[center_55%]" style={{ backgroundImage: "url('/hero-gym.jpg')" }} />
      <div aria-hidden className="absolute inset-0 -z-20 bg-cover bg-center [clip-path:polygon(0_0,58%_0,42%_100%,0_100%)]" style={{ backgroundImage: "url('/pool.jpg')" }} />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,.82)_0%,rgba(0,0,0,.55)_45%,rgba(0,0,0,.15)_100%)]" />
      <div className="mx-auto max-w-3xl px-4 py-16 [&_p]:mx-auto [&>div]:justify-center">
        <h1 className="rise drop-shadow-[0_2px_10px_rgba(0,0,0,.9)] text-3xl sm:text-4xl md:text-5xl">Your gym, your coach, your progress.</h1>
        <p className="rise mt-5 max-w-xl text-lg text-slate-200 drop-shadow-[0_1px_8px_rgba(0,0,0,.95)]" style={{ animationDelay: '.15s' }}>Discover sports facilities, connect with professional coaches, and follow a personalized training journey designed to help you achieve better results.</p>
        <div className="rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: '.3s' }}>
          <a href="#gyms" className="rounded-lg bg-white px-5 py-2.5 font-semibold text-slate-900">Explore Sports Facilities</a>
          <Button onClick={() => window.dispatchEvent(new Event('join'))}>Join AthleteTrack</Button>
        </div>
      </div>
    </section>
    <section id="about" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-24">
      <h2 className="text-3xl md:text-4xl">Who is AthleteTrack for?</h2>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {ROLES.map(r => <div key={r.title} className="flex flex-col rounded-2xl bg-card/50 p-6 backdrop-blur-sm transition duration-300 hover:-translate-y-2 hover:scale-[1.03] hover:bg-card/90 hover:shadow-2xl focus-within:-translate-y-2 focus-within:bg-card/90">
          <h3 className="text-2xl">{r.title}</h3>
          <ul className="mt-4 flex-1 space-y-2 text-mute">{r.points.map(p => <li key={p}>{p}</li>)}</ul>
          <Link href={r.href} className="mt-6 rounded-lg px-4 py-2.5 text-center font-semibold text-black" style={{ background: r.color }}>{r.cta}</Link>
        </div>)}
      </div>
    </section>
    <Discover />
    <footer id="contact" className="scroll-mt-20 border-t border-line bg-card">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 md:grid-cols-2">
        <div><h2 className="text-3xl">Contact us</h2><p className="mt-3 text-mute">Questions about joining or listing your club? Send us a message.</p>
          <ul className="mt-6 space-y-3">{links.map(([k, v, href]) => <li key={k}><span className="inline-block w-24 text-mute">{k}</span><a className="text-accent" href={href}>{v}</a></li>)}
            {contact.address && <li><span className="inline-block w-24 text-mute">Address</span>{contact.address}</li>}</ul></div>
        <ContactForm />
      </div>
    </footer>
  </>);
}
