import { notify } from '@/lib/notify';
import { registerSchema } from '@/validations';
import { registerUser } from '@/services/auth';
import { createSession, home } from '@/lib/auth';
import { Facility } from '@/models';

export async function POST(request: Request) {
  const input = registerSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) {
    const issue = input.error.issues[0];
    const field = issue.path.join('.');
    return Response.json({ error: field ? `Check this field: ${field}. ${field === 'password' ? 'It needs at least 8 characters.' : ''}` : issue.message }, { status: 400 });
  }
  try {
    const user = await registerUser(input.data);
    await createSession(user.id);
    // Tell the club that a new person asked to join.
    if ('facility' in input.data && input.data.facility) {
      const club = await Facility.findById(input.data.facility).select('director').lean();
      if (club) await notify(club.director, 'membership', `${input.data.name} asked to join your club.`);
    }
    return Response.json({ redirect: home(user.role) }, { status: 201 });
  } catch (e) {
    if ((e as { code?: number }).code === 11000) return Response.json({ error: 'An account with this email already exists.' }, { status: 409 });
    if ((e as Error).message === 'CLUB_NOT_FOUND') return Response.json({ error: 'This club was not found. Choose another one.' }, { status: 404 });
    console.error(e);
    return Response.json({ error: 'Something went wrong. Try again.' }, { status: 500 });
  }
}
