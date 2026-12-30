'use client';
import { FormEvent, useEffect, useState } from 'react';
import { geocode, Point } from '@/lib/geo';
import { Button, field } from './ui';

export default function ClubLocation() {
  const [spot, setSpot] = useState<Point | null>(null);
  const [address, setAddress] = useState('');
  const [status, setStatus] = useState('');
  useEffect(() => {
    fetch('/api/club-location').then(r => r.json()).then(d => {
      if (d.error) return setStatus(d.error);
      setAddress(d.address); if (d.lat != null) setSpot({ lat: d.lat, lon: d.lon });
    }).catch(() => setStatus('Could not reach the server.'));
  }, []);

  const save = async (find: () => Promise<Point>, text?: string) => {
    setStatus('Saving…');
    try {
      const point = await find();
      const res = await fetch('/api/club-location', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...point, ...(text && { address: text }) }) });
      if (!res.ok) throw new Error((await res.json()).error);
      setSpot(point); setStatus('Saved ✓');
    } catch (e) { setStatus(e instanceof Error ? e.message : 'Could not save.'); }
  };
  const here = () => save(() => new Promise((done, fail) => {
    if (!navigator.geolocation) return fail(new Error('This browser cannot share a location. Type the address instead.'));
    navigator.geolocation.getCurrentPosition(p => done({ lat: p.coords.latitude, lon: p.coords.longitude }), () => fail(new Error('Location not allowed. Type the address instead.')), { timeout: 10000 });
  }));
  const submit = (e: FormEvent) => { e.preventDefault(); if (address.trim()) save(() => geocode(address.trim()), address.trim()); };

  return (
    <section className="space-y-2">
      <h2 className="text-2xl">Club location</h2>
      <p className="text-sm text-mute">Needed to show your club on the map and in “near me” searches.</p>
      <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
        <input className={field} aria-label="Club address" placeholder="Address, city" maxLength={200} value={address} onChange={e => setAddress(e.target.value)} />
        <Button type="submit" className="whitespace-nowrap">Save address</Button>
        <button type="button" onClick={here} className="whitespace-nowrap rounded-lg border border-line px-4 py-2">◎ I am at the club</button>
      </form>
      <p role="status" className="text-sm text-accent">{status}</p>
      {spot && <a className="text-sm underline" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${spot.lat}&mlon=${spot.lon}#map=17/${spot.lat}/${spot.lon}`}>Check the point on the map</a>}
    </section>
  );
}
