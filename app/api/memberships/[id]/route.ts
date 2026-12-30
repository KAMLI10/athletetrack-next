import { notify } from '@/lib/notify';
import { fail, myClub } from '@/lib/api';
import { Membership } from '@/models';
import { decisionSchema, id as idSchema } from '@/validations';

// Club: accept or reject a pending request made to its own facility.
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const club = await myClub();
  if (club instanceof Response) return club;
  const id = idSchema.safeParse((await params).id);
  const data = decisionSchema.safeParse(await request.json().catch(() => null));
  if (!id.success || !data.success) return fail('Check the fields.', 400);
  const done = await Membership.findOneAndUpdate({ _id: id.data, facility: club._id, status: 'pending' }, { status: data.data.status });
  if (!done) return fail('Request not found.', 404);
  await notify(done.user, 'membership', `${club.name} ${data.data.status} your request to join.`);
  return Response.json({ ok: true });
}
