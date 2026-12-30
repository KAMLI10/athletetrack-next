import { currentUser } from '@/lib/auth';
import { Facility } from '@/models';
import { scheduleSchema } from '@/validations';

const fail = (error: string, status: number) => Response.json({ error }, { status });

// A club can only read and change its own planning: the facility is found from the logged-in user.
async function mine() {
  const me = await currentUser();
  if (!me) return fail('Log in first.', 401);
  if (me.role !== 'director') return fail('Only clubs can edit a planning.', 403);
  const facility = await Facility.findOne({ director: me.id });
  return facility ?? fail('No club is linked to this account.', 404);
}
const send = (f: { name: string; schedule: unknown[] }) => Response.json({ name: f.name, schedule: f.schedule });

export async function GET() {
  const facility = await mine();
  return facility instanceof Response ? facility : send(facility);
}
export async function PUT(request: Request) {
  const facility = await mine();
  if (facility instanceof Response) return facility;
  const data = scheduleSchema.safeParse(await request.json().catch(() => null));
  if (!data.success) return fail(data.error.issues[0].message.startsWith('The end') ? data.error.issues[0].message : 'Check the fields.', 400);
  facility.set('schedule', data.data.schedule);
  await facility.save();
  return send(facility);
}
