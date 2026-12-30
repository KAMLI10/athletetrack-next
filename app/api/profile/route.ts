import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { currentUser, endSession } from '@/lib/auth';
import { Conversation, Feedback, Message, Notification, NutritionProgram, Progress, TrainingProgram, CoachAthlete, Facility, Membership, Review, User } from '@/models';
import { detailsSchema } from '@/validations';
import { ageFrom } from '@/lib/age';

const passwordSchema = z.object({ current: z.string().min(1).max(72), password: z.string().min(8).max(72) }).strict();
const deleteSchema = z.object({ current: z.string().min(1).max(72) }).strict();
const fail = (error: string, status: number) => Response.json({ error }, { status });
const passwordOk = async (id: string, password: string) => {
  const user = await User.findById(id).select('+passwordHash');
  return user && (await bcrypt.compare(password, user.passwordHash)) ? user : null;
};

export async function PATCH(request: Request) {
  const me = await currentUser();
  if (!me) return fail('Log in first.', 401);
  const body = await request.json().catch(() => null);

  const change = passwordSchema.safeParse(body);
  if (change.success) {
    const user = await passwordOk(me.id, change.data.current);
    if (!user) return fail('Current password is wrong.', 403);
    user.passwordHash = await bcrypt.hash(change.data.password, 12);
    await user.save();
    return Response.json({ ok: true });
  }

  const details = detailsSchema.safeParse(body);
  if (!details.success) return fail(`Check this field: ${details.error.issues[0].path.join('.') || 'form'}.`, 400);
  const { name, speciality, qualification, facilityName, city, kind, ...profile } = details.data;
  const age = ageFrom(profile.birthDate), min = me.role === 'athlete' ? 5 : 18;
  if (age !== null && (age < min || age > 100)) return fail(`The age must be between ${min} and 100.`, 400);

  // "profile.phone" style keys change one value without erasing the others.
  const set: Record<string, unknown> = { name };
  for (const [k, v] of Object.entries(profile)) set[`profile.${k}`] = v;
  if (me.role === 'coach') Object.assign(set, speciality && { 'coachProfile.speciality': speciality }, qualification && { 'coachProfile.qualification': qualification });
  await User.updateOne({ _id: me.id }, { $set: set }, { runValidators: true });
  if (me.role === 'director') await Facility.updateOne({ director: me.id }, { $set: { ...(facilityName && { name: facilityName }), ...(city && { city }), ...(kind && { kind }) } });
  return Response.json({ ok: true });
}

// Deletes the account and everything linked to it. The password is asked again.
export async function DELETE(request: Request) {
  const me = await currentUser();
  if (!me) return fail('Log in first.', 401);
  if (me.role === 'admin') return fail('An administrator account cannot be deleted here.', 403);
  const data = deleteSchema.safeParse(await request.json().catch(() => null));
  if (!data.success || !(await passwordOk(me.id, data.data.current))) return fail('Current password is wrong.', 403);

  const clubs = (await Facility.find({ director: me.id }).select('_id')).map(f => f._id);
  const links = await CoachAthlete.find({ $or: [{ coach: me.id }, { athlete: me.id }, { facility: { $in: clubs } }] }).select('_id');
  const talks = await Conversation.find({ link: { $in: links.map(l => l._id) } }).select('_id');
  await Promise.all([
    Message.deleteMany({ conversation: { $in: talks.map(t => t._id) } }),
    Conversation.deleteMany({ _id: { $in: talks.map(t => t._id) } }),
    Notification.deleteMany({ $or: [{ user: me.id }, { from: me.id }] }),
    TrainingProgram.deleteMany({ $or: [{ athlete: me.id }, { coach: me.id }] }),
    NutritionProgram.deleteMany({ $or: [{ athlete: me.id }, { coach: me.id }] }),
    Progress.deleteMany({ athlete: me.id }),
    Feedback.deleteMany({ $or: [{ athlete: me.id }, { coach: me.id }] }),
    Membership.deleteMany({ $or: [{ user: me.id }, { facility: { $in: clubs } }] }),
    Review.deleteMany({ $or: [{ user: me.id }, { facility: { $in: clubs } }] }),
    CoachAthlete.deleteMany({ $or: [{ coach: me.id }, { athlete: me.id }, { facility: { $in: clubs } }] }),
  ]);
  await Facility.deleteMany({ director: me.id });
  await User.deleteOne({ _id: me.id });
  await endSession();
  return Response.json({ ok: true });
}
