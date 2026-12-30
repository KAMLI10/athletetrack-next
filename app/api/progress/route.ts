import { notify } from '@/lib/notify';
import { currentUser } from '@/lib/auth';
import { fail, userWithRole } from '@/lib/api';
import { activeLinks } from '@/lib/coaching';
import { Feedback, Progress } from '@/models';
import { feedbackSchema, id as idSchema, replySchema, weightSchema } from '@/validations';

const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const nearToday = (day: string) => Math.abs(Date.parse(day) - Date.now()) <= 2 * 864e5;

// The athlete reads their own results. A coach reads an assigned athlete with ?athlete=.
export async function GET(request: Request) {
  const me = await currentUser();
  if (!me) return fail('Log in first.', 401);
  const query = new URL(request.url).searchParams;
  const today = query.get('today') ?? '';
  if (!isDay(today)) return fail('Check the date.', 400);
  let athlete = me.id;
  if (me.role === 'coach') {
    athlete = query.get('athlete') ?? '';
    if (!idSchema.safeParse(athlete).success || !(await activeLinks({ coach: me.id, athlete })).length) return fail('This athlete is not assigned to you.', 403);
  } else if (me.role !== 'athlete') return fail('You are not allowed to do this.', 403);

  // The last 14 days, oldest first.
  const days = Array.from({ length: 14 }, (_, i) => new Date(Date.parse(today) - (13 - i) * 864e5).toISOString().slice(0, 10));
  const [ticks, weights, feedback] = await Promise.all([
    Progress.find({ athlete, kind: { $in: ['workout', 'meal'] }, day: { $in: days } }).select('kind day').lean(),
    Progress.find({ athlete, kind: 'weight' }).sort({ day: -1 }).limit(20).select('day value').lean(),
    Feedback.find({ athlete, ...(me.role === 'coach' && { coach: me.id }) }).sort({ day: -1 }).limit(7).select('day rating comment reply').lean(),
  ]);
  return Response.json({
    days: days.map(day => ({ day, exercises: ticks.filter(t => t.day === day && t.kind === 'workout').length, meals: ticks.filter(t => t.day === day && t.kind === 'meal').length })),
    weights: weights.reverse().map(w => ({ day: w.day, value: w.value })),
    feedback: feedback.map(f => ({ id: String(f._id), day: f.day, rating: f.rating, comment: f.comment, reply: f.reply })),
  });
}

// Athlete: save today's weight, or how today's session felt.
export async function POST(request: Request) {
  const me = await userWithRole('athlete');
  if (me instanceof Response) return me;
  const body = await request.json().catch(() => null);
  const weight = weightSchema.safeParse(body), note = feedbackSchema.safeParse(body);
  const data = weight.success ? weight.data : note.success ? note.data : null;
  if (!data) return fail('Check the fields.', 400);
  if (!nearToday(data.day)) return fail('You can only add today.', 400);
  if (weight.success) {
    await Progress.updateOne({ athlete: me.id, kind: 'weight', day: data.day }, { value: weight.data.weightKg, unit: 'kg' }, { upsert: true, runValidators: true });
  } else if (note.success) {
    const [link] = await activeLinks({ athlete: me.id });
    if (!link) return fail('You need a coach to send feedback.', 403);
    // A new version of today's feedback needs a new answer.
    await Feedback.updateOne({ athlete: me.id, day: data.day }, { coach: link.coach, rating: note.data.rating, comment: note.data.comment ?? '', $unset: { reply: 1 } }, { upsert: true, runValidators: true });
    await notify(link.coach, 'feedback', `${me.name} sent feedback about a session.`);
  }
  return Response.json({ ok: true });
}

// Coach: answer a feedback.
export async function PATCH(request: Request) {
  const me = await userWithRole('coach');
  if (me instanceof Response) return me;
  const data = replySchema.safeParse(await request.json().catch(() => null));
  if (!data.success) return fail('Write an answer first.', 400);
  const found = await Feedback.findOne({ _id: data.data.id, coach: me.id });
  if (!found || !(await activeLinks({ coach: me.id, athlete: String(found.athlete) })).length) return fail('Feedback not found.', 404);
  found.reply = data.data.reply;
  await found.save();
  await notify(found.athlete, 'feedback', 'Your coach answered your feedback.');
  return Response.json({ ok: true });
}
