import { connectDB } from '@/lib/db';
import { currentUser } from '@/lib/auth';
import { Facility, Membership, Review } from '@/models';

// Public list of clubs. "mine" is filled only for the logged-in user.
export async function GET() {
  try {
    await connectDB();
    const me = await currentUser();
    const list = await Facility.find({ status: { $ne: 'rejected' } })
      .select('name city address lat lon schedule').sort({ city: 1, name: 1 }).limit(50).lean();
    const ids = list.map(c => c._id);
    const [reviews, memberships] = await Promise.all([
      Review.find({ facility: { $in: ids } }).select('facility user rating').lean(),
      me ? Membership.find({ user: me.id, facility: { $in: ids } }).select('facility status').lean() : [],
    ]);
    const clubs = list.map(c => {
      const id = String(c._id);
      const ratings = reviews.filter(r => String(r.facility) === id);
      return {
        id, name: c.name, city: c.city, address: c.address, lat: c.lat, lon: c.lon,
        schedule: (c.schedule ?? []).map(s => ({ day: s.day, start: s.start, end: s.end, name: s.name, audience: s.audience, full: s.full })),
        rating: { count: ratings.length, average: ratings.reduce((sum, r) => sum + r.rating, 0) / (ratings.length || 1) },
        mine: {
          status: memberships.find(m => String(m.facility) === id)?.status ?? null,
          stars: ratings.find(r => String(r.user) === me?.id)?.rating ?? null,
        },
      };
    });
    return Response.json({ clubs });
  } catch {
    return Response.json({ error: 'Could not load the clubs.' }, { status: 500 });
  }
}
