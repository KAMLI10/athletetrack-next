import { notify } from '@/lib/notify';
import { fail, myClub } from '@/lib/api';
import { CoachAthlete, Membership, User } from '@/models';
import { assignSchema } from '@/validations';

// Club: give one of its athletes a coach (or remove the coach with coach: null).
export async function PUT(request: Request) {
  const club = await myClub();
  if (club instanceof Response) return club;
  const data = assignSchema.safeParse(await request.json().catch(() => null));
  if (!data.success) return fail('Check the fields.', 400);
  const { athlete, coach } = data.data;
  // Both people must be accepted members of this club, with the right role.
  const isMember = async (user: string, role: 'athlete' | 'coach') =>
    Boolean(await Membership.exists({ user, facility: club._id, status: 'accepted' })) && Boolean(await User.exists({ _id: user, role }));
  if (!(await isMember(athlete, 'athlete')) || (coach && !(await isMember(coach, 'coach')))) return fail('Both must be accepted members of your club.', 403);

  const before = await CoachAthlete.findOne({ athlete, facility: club._id, status: 'accepted' }).lean();
  await CoachAthlete.updateMany({ athlete, facility: club._id, status: 'accepted' }, { status: 'ended' });
  if (coach) await CoachAthlete.updateOne({ coach, athlete, facility: club._id }, { status: 'accepted', requestedBy: 'director' }, { upsert: true, runValidators: true });
  if (String(before?.coach ?? '') !== (coach ?? '')) {
    const people = await User.find({ _id: { $in: coach ? [athlete, coach] : [athlete] } }).select('name').lean();
    const nameOf = (id: string) => people.find(p => String(p._id) === id)?.name ?? '';
    await notify(athlete, 'coaching', coach ? `Your club gave you a coach: ${nameOf(coach)}.` : 'Your club removed your coach.');
    if (coach) await notify(coach, 'coaching', `${nameOf(athlete)} is now one of your athletes.`);
  }
  return Response.json({ ok: true });
}
