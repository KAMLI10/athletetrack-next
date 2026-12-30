import { fail, userWithRole } from '@/lib/api';
import { activeLinks } from '@/lib/coaching';
import { NutritionProgram, Progress, TrainingProgram } from '@/models';
import { doneSchema } from '@/validations';

// Athlete: tick or untick an exercise or meal for today.
export async function POST(request: Request) {
  const me = await userWithRole('athlete');
  if (me instanceof Response) return me;
  const data = doneSchema.safeParse(await request.json().catch(() => null));
  if (!data.success) return fail('Check the fields.', 400);
  const { kind, item, day, done } = data.data;
  // Only "today" can be changed. One day of margin covers time zones.
  if (Math.abs(Date.parse(day) - Date.now()) > 2 * 864e5) return fail('You can only tick today.', 400);
  const [link] = await activeLinks({ athlete: me.id });
  const mine = { athlete: me.id, coach: link?.coach };
  const exists = link && (kind === 'meal'
    ? await NutritionProgram.exists({ ...mine, 'meals._id': item })
    : await TrainingProgram.exists({ ...mine, 'items._id': item }));
  if (!exists) return fail('This is not in your plan.', 404);
  if (done) await Progress.updateOne({ athlete: me.id, item, day }, { kind }, { upsert: true, runValidators: true });
  else await Progress.deleteOne({ athlete: me.id, item, day });
  return Response.json({ ok: true });
}
