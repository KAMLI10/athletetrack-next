import { fail, myClub } from '@/lib/api';
import { locationSchema } from '@/validations';

export async function GET() {
  const club = await myClub();
  return club instanceof Response ? club : Response.json({ lat: club.lat ?? null, lon: club.lon ?? null, address: club.address ?? '' });
}
export async function PUT(request: Request) {
  const club = await myClub();
  if (club instanceof Response) return club;
  const data = locationSchema.safeParse(await request.json().catch(() => null));
  if (!data.success) return fail('Check the fields.', 400);
  club.set(data.data);
  await club.save();
  return Response.json({ lat: club.lat, lon: club.lon, address: club.address ?? '' });
}
