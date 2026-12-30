import { notify } from '@/lib/notify';
import { fail, userWithRole } from '@/lib/api';
import { activeLinks } from '@/lib/coaching';
import { NutritionProgram, Progress, TrainingProgram, User } from '@/models';
import { id as idSchema, nutritionSchema, trainingSchema } from '@/validations';

// Coach: without ?athlete= the list of assigned athletes, with it that athlete's plans and results.
export async function GET(request: Request) {
  const me = await userWithRole('coach');
  if (me instanceof Response) return me;
  const links = await activeLinks({ coach: me.id });
  const athlete = new URL(request.url).searchParams.get('athlete');
  if (!athlete) {
    const users = await User.find({ _id: { $in: links.map(l => l.athlete) } }).select('name').sort({ name: 1 }).lean();
    return Response.json({ athletes: users.map(u => ({ id: String(u._id), name: u.name })) });
  }
  if (!idSchema.safeParse(athlete).success || !links.some(l => String(l.athlete) === athlete)) return fail('This athlete is not assigned to you.', 403);
  const since = new Date(Date.now() - 7 * 864e5);
  const [training, nutrition, done] = await Promise.all([
    TrainingProgram.findOne({ coach: me.id, athlete }).lean(),
    NutritionProgram.findOne({ coach: me.id, athlete }).lean(),
    Progress.find({ athlete, item: { $exists: true }, date: { $gte: since } }).select('item').lean(),
  ]);
  const times: Record<string, number> = {};
  for (const d of done) times[String(d.item)] = (times[String(d.item)] ?? 0) + 1;
  return Response.json({ training, nutrition, times });
}

// Coach: save the training plan (body has "items") or the nutrition plan (body has "meals").
export async function PUT(request: Request) {
  const me = await userWithRole('coach');
  if (me instanceof Response) return me;
  const body = await request.json().catch(() => null);
  const isMeals = Boolean(body && 'meals' in body);
  const data = (isMeals ? nutritionSchema : trainingSchema).safeParse(body);
  if (!data.success) return fail(`Check this field: ${data.error.issues[0].path.join(' ')}.`, 400);
  const { athlete, ...plan } = data.data;
  if (!(await activeLinks({ coach: me.id, athlete })).length) return fail('This athlete is not assigned to you.', 403);
  const options = { upsert: true, returnDocument: 'after' as const, runValidators: true };
  const saved = isMeals ? await NutritionProgram.findOneAndUpdate({ coach: me.id, athlete }, plan, options).lean()
    : await TrainingProgram.findOneAndUpdate({ coach: me.id, athlete }, plan, options).lean();
  await notify(athlete, 'program', `Your coach updated your ${isMeals ? 'nutrition' : 'training'} plan.`);
  return Response.json({ saved });
}
