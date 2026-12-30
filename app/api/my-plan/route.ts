import { fail, userWithRole } from '@/lib/api';
import { activeLinks } from '@/lib/coaching';
import { NutritionProgram, Progress, TrainingProgram } from '@/models';

// Athlete: the plans from the current coach, and what is already ticked for the given day.
export async function GET(request: Request) {
  const me = await userWithRole('athlete');
  if (me instanceof Response) return me;
  const day = new URL(request.url).searchParams.get('day') ?? '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return fail('Check the date.', 400);
  const [link] = await activeLinks({ athlete: me.id });
  if (!link) return Response.json({ training: null, nutrition: null, done: [] });
  const [training, nutrition, done] = await Promise.all([
    TrainingProgram.findOne({ coach: link.coach, athlete: me.id }).lean(),
    NutritionProgram.findOne({ coach: link.coach, athlete: me.id }).lean(),
    Progress.find({ athlete: me.id, day, item: { $exists: true } }).select('item').lean(),
  ]);
  return Response.json({ training, nutrition, done: done.map(d => String(d.item)) });
}
