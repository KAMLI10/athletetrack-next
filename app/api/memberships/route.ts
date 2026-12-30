import { notify } from '@/lib/notify';
import { fail, myClub, userWithRole } from '@/lib/api';
import { CoachAthlete, Facility, Membership, User } from '@/models';
import { ageFrom } from '@/lib/age';
import { membershipSchema } from '@/validations';

// Club: requests and members of its own facility.
export async function GET() {
  const club = await myClub();
  if (club instanceof Response) return club;
  const list = await Membership.find({ facility: club._id, status: { $in: ['pending', 'accepted'] } })
    .populate({ path: 'user', select: 'name email role profile.phone profile.birthDate', model: User }).sort({ createdAt: -1 }).lean();
  const links = await CoachAthlete.find({ facility: club._id, status: 'accepted' }).select('coach athlete').lean();
  return Response.json({ memberships: list.map(m => {
    const u = m.user as unknown as { _id: unknown; name: string; email: string; role: string; profile?: { phone?: string; birthDate?: Date } } | null;
    return { id: String(m._id), status: m.status, name: u?.name ?? 'Deleted account', email: u?.email ?? '', role: u?.role ?? '', userId: String(u?._id ?? ''), phone: u?.profile?.phone ?? '', age: ageFrom(u?.profile?.birthDate),
      coachId: String(links.find(l => String(l.athlete) === String(u?._id))?.coach ?? '') };
  }) });
}
// Athlete or coach: ask to join a club.
export async function POST(request: Request) {
  const me = await userWithRole('athlete', 'coach');
  if (me instanceof Response) return me;
  const data = membershipSchema.safeParse(await request.json().catch(() => null));
  if (!data.success) return fail('Check the fields.', 400);
  const club = await Facility.findOne({ _id: data.data.facility, status: { $ne: 'rejected' } }).select('director').lean();
  if (!club) return fail('Club not found.', 404);
  const found = await Membership.findOne({ user: me.id, facility: data.data.facility });
  if (!found) await Membership.create({ user: me.id, facility: data.data.facility });
  else if (found.status === 'rejected' || found.status === 'ended') { found.status = 'pending'; await found.save(); }
  if (found?.status !== 'accepted') await notify(club.director, 'membership', `${me.name} asked to join your club.`);
  return Response.json({ ok: true }, { status: 201 });
}
