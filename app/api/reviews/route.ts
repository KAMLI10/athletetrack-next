import { fail, userWithRole } from '@/lib/api';
import { Membership, Review } from '@/models';
import { reviewSchema } from '@/validations';

// Only accepted members can rate a club, one rating each (a new one replaces it).
export async function POST(request: Request) {
  const me = await userWithRole('athlete');
  if (me instanceof Response) return me;
  const data = reviewSchema.safeParse(await request.json().catch(() => null));
  if (!data.success) return fail('Check the fields.', 400);
  const { facility, rating, comment } = data.data;
  if (!(await Membership.exists({ user: me.id, facility, status: 'accepted' }))) return fail('Only members can rate this club.', 403);
  await Review.updateOne({ user: me.id, facility }, { rating, ...(comment && { comment }) }, { upsert: true, runValidators: true });
  return Response.json({ ok: true });
}
