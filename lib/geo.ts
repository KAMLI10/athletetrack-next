export type Point = { lat: number; lon: number };
export type Place = Point & { id: string; name: string; sport: string; address?: string; phone?: string; website?: string; hours?: string; km: number };

export const SPORTS = ['Gym & fitness', 'Swimming', 'Boxing & martial arts', 'Basketball', 'Football', 'Tennis', 'Yoga & Pilates', 'Athletics & other'];

const sportOf = (t: Record<string, string>) => {
  const s = `${t.sport ?? ''} ${t.leisure ?? ''} ${t.amenity ?? ''}`;
  if (/yoga|pilates/.test(s)) return SPORTS[6];
  if (/box|martial|judo|karate|taekwondo/.test(s)) return SPORTS[2];
  if (/swim/.test(s)) return SPORTS[1];
  if (/basketball/.test(s)) return SPORTS[3];
  if (/soccer|football|futsal/.test(s)) return SPORTS[4];
  if (/tennis/.test(s)) return SPORTS[5];
  if (/fitness|gym/.test(s)) return SPORTS[0];
  return SPORTS[7];
};

export function distanceKm(a: Point, b: Point) {
  const rad = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

// Address or city to coordinates (OpenStreetMap Nominatim). Call only on submit.
export async function geocode(q: string): Promise<Point> {
  const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`);
  const [hit] = res.ok ? await res.json() : [];
  if (!hit) throw new Error('Location not found. Try a city or a fuller address.');
  return { lat: Number(hit.lat), lon: Number(hit.lon) };
}

// Real sports facilities around a point, from OpenStreetMap (Overpass API).
export async function nearby(center: Point, km = 5): Promise<Place[]> {
  const around = `(around:${km * 1000},${center.lat},${center.lon})`;
  const query = `[out:json][timeout:25];(
    nwr["leisure"~"^(fitness_centre|sports_centre|sports_hall|stadium|dojo)$"]${around};
    nwr["leisure"~"^(swimming_pool|pitch|track)$"]["name"]${around};
    nwr["amenity"~"^(gym|dojo)$"]${around};
    nwr["club"="sport"]["name"]${around};
    nwr["sport"]["name"][!"shop"]${around};
  );out center 400;`;
  const res = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: new URLSearchParams({ data: query }) });
  if (!res.ok) throw new Error('The map service is busy. Try again in a moment.');
  const { elements } = await res.json();
  return elements.filter((e: any) => e.tags.access !== 'private').map((e: any) => {
    const t = e.tags, p = { lat: e.lat ?? e.center.lat, lon: e.lon ?? e.center.lon };
    return { ...p, id: `${e.type}${e.id}`, name: t.name ?? 'Sports place (name not listed)', sport: sportOf(t), km: distanceKm(center, p), phone: t.phone, website: t.website, hours: t.opening_hours,
      address: [t['addr:housenumber'], t['addr:street'], t['addr:city']].filter(Boolean).join(' ') };
  }).sort((a: Place, b: Place) => a.km - b.km);
}
