'use client';
import { FormEvent, useEffect, useRef, useState } from 'react';
import type { Map, LayerGroup, CircleMarker } from 'leaflet';
import { SPORTS, Place, Point, geocode, nearby, distanceKm } from '@/lib/geo';
import { Button, field } from './ui';
import ClubWindow, { Rating } from './ClubWindow';
import { Club } from '@/lib/planning';

// Words in a club's class names that count for each sport filter (same order as SPORTS).
const WORDS = [/gym|fitness|muscu|pump|hiit|cardio|circuit|tabata|training/i, /swim|aqua|natation/i, /box|martial|judo|karate|combat|taekwondo/i,
  /basket/i, /foot/i, /tennis/i, /yoga|pilates/i, /athlet|running/i];

// Google Maps inside the page: it shows Google's own search results around a point.
// With a key it uses the official Maps Embed API. Without one it uses Google's simple embed address.
const KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY;
const googleUrl = (what: string, p: Point, km: number) => {
  const zoom = km <= 5 ? 13 : km <= 10 ? 12 : 11, at = `${p.lat},${p.lon}`, q = encodeURIComponent(what);
  return KEY ? `https://www.google.com/maps/embed/v1/search?key=${KEY}&q=${q}&center=${at}&zoom=${zoom}`
    : `https://maps.google.com/maps?q=${q}&ll=${at}&z=${zoom}&output=embed`;
};

export default function Discover() {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<Map | null>(null);
  const layer = useRef<LayerGroup | null>(null);
  const markers = useRef<Record<string, CircleMarker>>({});
  const [ready, setReady] = useState(false);
  const [center, setCenter] = useState<Point | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const [sport, setSport] = useState('');
  const [open, setOpen] = useState('');
  const [status, setStatus] = useState('Use your location or search a city to see facilities around you.');
  const [busy, setBusy] = useState(false);
  const [radius, setRadius] = useState(5);
  const [view, setView] = useState<'google' | 'site'>('google');
  const shown = places.filter(p => !sport || p.sport === sport);
  const what = sport ? sport.split(' & ')[0] : 'gym';
  const [clubs, setClubs] = useState<Club[]>([]);
  const [clubError, setClubError] = useState('');
  const [picked, setPicked] = useState('');
  const loadClubs = () => fetch('/api/clubs').then(r => r.json())
    .then(d => d.clubs ? (setClubs(d.clubs), setClubError('')) : setClubError(d.error)).catch(() => setClubError('Could not load the clubs.'));
  useEffect(() => { loadClubs(); }, []);
  // After a search, clubs farther than 5 km are hidden. Clubs that have not set a location are always listed.
  const listed = clubs
    .map(c => ({ ...c, km: center && c.lat != null && c.lon != null ? distanceKm(center, { lat: c.lat, lon: c.lon }) : null }))
    .filter(c => (c.km === null || c.km <= radius) && (!sport || c.schedule.some(s => WORDS[SPORTS.indexOf(sport)].test(s.name))))
    .sort((a, b) => (a.km ?? 99) - (b.km ?? 99));

  useEffect(() => {
    let gone = false;
    import('leaflet').then(L => {
      if (gone || !box.current) return;
      map.current = L.map(box.current, { scrollWheelZoom: false }).setView([36.75, 3.06], 11);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap contributors' }).addTo(map.current);
      layer.current = L.layerGroup().addTo(map.current);
      setReady(true);
    });
    return () => { gone = true; map.current?.remove(); map.current = null; };
  }, []);

  useEffect(() => {
    if (!ready) return;
    import('leaflet').then(L => {
      layer.current!.clearLayers(); markers.current = {};
      if (center) L.circleMarker([center.lat, center.lon], { radius: 9, color: '#fff', fillColor: '#f43f5e', fillOpacity: 1 }).bindTooltip('Search point').addTo(layer.current!);
      listed.forEach(c => {
        if (c.lat == null || c.lon == null) return;
        const label = document.createElement('b'); label.textContent = c.name;
        L.circleMarker([c.lat, c.lon], { radius: 10, color: '#fff', fillColor: '#fb8c28', fillOpacity: 1 }).bindTooltip(label).on('click', () => setPicked(c.id)).addTo(layer.current!);
      });
      shown.forEach(p => {
        const label = document.createElement('b'); label.textContent = p.name;
        markers.current[p.id] = L.circleMarker([p.lat, p.lon], { radius: 7, color: '#2563eb' }).bindPopup(label).on('click', () => {
          setOpen(p.id); document.getElementById(p.id)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }).addTo(layer.current!);
      });
    });
  }, [ready, center, places, sport, clubs]);

  const search = async (find: () => Promise<Point>, km = radius) => {
    setBusy(true); setStatus('Searching…'); setPlaces([]);
    try {
      const point = await find();
      setCenter(point); map.current?.setView([point.lat, point.lon], 13);
      const found = await nearby(point, km);
      setPlaces(found);
      setStatus(found.length ? `${found.length} places within ${km} km (OpenStreetMap)` : `Nothing mapped within ${km} km. Try a bigger distance or the Google Maps view.`);
    } catch (e) { setStatus(e instanceof Error ? e.message : 'Search failed.'); }
    setBusy(false);
  };
  const locate = () => search(() => new Promise((done, fail) => {
    if (!navigator.geolocation) return fail(new Error('Your browser cannot share a location. Search a city instead.'));
    navigator.geolocation.getCurrentPosition(
      p => done({ lat: p.coords.latitude, lon: p.coords.longitude }),
      e => fail(new Error(e.code === 1 ? 'Location permission denied. Search a city instead.' : 'Location unavailable. Search a city instead.')),
      { timeout: 10000 });
  }));
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get('q')).trim();
    if (q) search(() => geocode(q));
  };
  const show = (p: Place) => { setOpen(open === p.id ? '' : p.id); map.current?.setView([p.lat, p.lon], 15); markers.current[p.id]?.openPopup(); };

  return (
    <section id="gyms" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24">
      <h2 className="text-3xl md:text-4xl">Discover sport near you</h2>
      <div className="mt-6 flex flex-col gap-3 md:flex-row">
        <form onSubmit={submit} className="flex flex-1 gap-2"><input name="q" aria-label="City or address" placeholder="City or address" className={field} /><Button type="submit" disabled={busy}>Search</Button></form>
        <select aria-label="Search distance" value={radius} disabled={busy} className="rounded-lg border border-line bg-bg px-3 py-2"
          onChange={e => { const km = Number(e.target.value); setRadius(km); if (center) search(async () => center, km); }}>
          {[5, 10, 20].map(k => <option key={k} value={k}>{k} km</option>)}
        </select>
        <button onClick={locate} disabled={busy} className="rounded-lg border border-line px-4 py-2 font-medium hover:border-accent disabled:opacity-50">◎ Use my location</button>
      </div>
      <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
        {['', ...SPORTS].map(s => <button key={s} aria-pressed={sport === s} onClick={() => setSport(s)} className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm ${sport === s ? 'border-accent bg-accent text-on' : 'border-line text-mute hover:text-ink'}`}>{s || 'All sports'}</button>)}
      </div>
      <p role="status" className="my-3 text-sm text-mute">{center && view === 'google' && !busy ? 'Google Maps results around your search. Click a place on the map to see it.' : status}</p>
      {center && <div className="mb-3 mr-3 inline-flex rounded-lg border border-line p-1 text-sm">
        {([['google', 'Google Maps'], ['site', 'AthleteTrack map']] as const).map(([v, label]) =>
          <button key={v} aria-pressed={view === v} onClick={() => setView(v)} className={`rounded-md px-3 py-1.5 ${view === v ? 'bg-accent text-on' : 'text-mute'}`}>{label}</button>)}
      </div>}
      {center && <a className="mb-4 inline-block rounded-lg border border-line px-4 py-2 text-sm font-medium hover:border-accent" target="_blank" rel="noreferrer"
        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${what} near ${center.lat},${center.lon}`)}`}>Open in Google Maps ↗</a>}
      <div className="grid gap-4 lg:grid-cols-[1fr_1.3fr]">
        <ul className="order-2 max-h-[30rem] overflow-y-auto lg:order-1">
          {clubError && <li className="p-3 text-sm text-red-500">{clubError}</li>}
          {listed.map(c => <li key={c.id} className="border-b border-line">
            <button onClick={() => setPicked(c.id)} className="block w-full p-3 text-left hover:bg-card">
              <span className="flex justify-between gap-3"><b className="text-lg">{c.name}</b>{c.km !== null && <span className="shrink-0 text-sm text-accent">{c.km.toFixed(1)} km</span>}</span>
              <span className="block text-sm text-mute">{c.city}</span>
              <Rating {...c.rating} />
              <span className="mt-1 block text-sm font-medium text-accent">See planning and join →</span>
            </button>
          </li>)}
          {view === 'site' && shown.length > 0 && <li className="p-3 text-xs uppercase text-mute">Other places (not on AthleteTrack yet)</li>}
          {(view === 'site' || !center) && shown.map(p => <li key={p.id} id={p.id} className={`border-b border-line p-3 ${open === p.id ? 'bg-card' : ''}`}>
            <div className="flex justify-between gap-3"><h3 className="text-lg">{p.name}</h3><span className="shrink-0 text-sm text-accent">{p.km.toFixed(1)} km</span></div>
            <p className="text-sm text-mute">{p.sport}</p>
            <button onClick={() => show(p)} className="mt-1 text-sm font-medium text-accent">{open === p.id ? 'Hide details' : 'View details'}</button>
            {open === p.id && <div className="mt-2 space-y-1 text-sm">
              <p>{p.address || 'Address not listed'}</p>{p.hours && <p>Hours: {p.hours}</p>}{p.phone && <p><a href={`tel:${p.phone}`}>{p.phone}</a></p>}
              {p.website?.startsWith('http') && <p><a className="underline" href={p.website} target="_blank" rel="noreferrer">Website</a></p>}
              <p><a className="underline" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/directions?to=${p.lat},${p.lon}`}>Directions</a></p>
            </div>}
          </li>)}
        </ul>
        <div className="relative order-1 h-96 overflow-hidden rounded-xl border border-line lg:order-2 lg:h-[30rem]">
          <div ref={box} aria-label="Map of facilities" className="h-full w-full" />
          {center && view === 'google' && <iframe title="Google Maps results" src={googleUrl(`${what} near ${center.lat},${center.lon}`, center, radius)}
            className="absolute inset-0 z-[1000] h-full w-full border-0 bg-card" loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" />}
        </div>
      </div>
      <ClubWindow club={clubs.find(c => c.id === picked)} onClose={() => setPicked('')} reload={loadClubs} />
    </section>
  );
}
