import { z } from 'zod';
import { ageFrom } from '../lib/age';
import { DAYS, AUDIENCES } from '../lib/planning';

const str = (max = 200) => z.string().trim().min(1).max(max);
export const id = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');
const num = z.number().nonnegative().optional();

const phone = z.string().trim().regex(/^\+?[\d\s-]{7,20}$/, 'Enter a valid phone number');
const whole = (min: number, max: number) => z.coerce.number().int().min(min).max(max);
// What each role must fill in at registration.
export const REQUIRED = {
  athlete: ['facility', 'phone', 'birthDate', 'gender', 'heightCm', 'weightKg', 'level', 'goal', 'emergencyName', 'emergencyPhone', 'consent'],
  coach: ['facility', 'phone', 'birthDate', 'gender', 'speciality', 'qualification', 'experienceYears', 'consent'],
  director: ['phone', 'birthDate', 'facilityName', 'kind', 'city', 'address'],
} as const;

// "admin" is deliberately absent: nobody can register as an administrator.
export const registerSchema = z.object({
  name: str(80), email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(8).max(72), role: z.enum(['athlete', 'coach', 'director']),
  speciality: str(100).optional(), qualification: str(200).optional(), facilityName: str(100).optional(), city: str(80).optional(), facility: id.optional(),
  phone: phone.optional(), birthDate: z.iso.date('Enter your date of birth').optional(), gender: z.enum(['female', 'male']).optional(),
  heightCm: whole(80, 250).optional(), weightKg: whole(20, 300).optional(), level: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  goal: str(200).optional(), health: str(1000).optional(), emergencyName: str(80).optional(), emergencyPhone: phone.optional(),
  experienceYears: whole(0, 60).optional(), address: str(200).optional(), kind: z.enum(['gym', 'pool', 'other']).optional(), consent: z.literal('on').optional(),
}).strict().superRefine((d, ctx) => {
  const missing = REQUIRED[d.role].filter(k => d[k] === undefined);
  if (missing.length) ctx.addIssue({ code: 'custom', message: `Please fill in: ${missing.join(', ')}` });
  const age = ageFrom(d.birthDate), min = d.role === 'athlete' ? 5 : 18;
  if (age !== null && (age < min || age > 100)) ctx.addIssue({ code: 'custom', message: `The age must be between ${min} and 100.` });
});
// Settings page: every detail can be changed. Only "health" may be emptied.
export const detailsSchema = z.object({
  name: str(80), phone: phone.optional(), birthDate: z.iso.date().optional(), gender: z.enum(['female', 'male']).optional(),
  heightCm: whole(80, 250).optional(), weightKg: whole(20, 300).optional(), level: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  goal: str(200).optional(), health: z.string().trim().max(1000).optional(), emergencyName: str(80).optional(), emergencyPhone: phone.optional(),
  speciality: str(100).optional(), qualification: str(200).optional(), experienceYears: whole(0, 60).optional(),
  facilityName: str(100).optional(), city: str(80).optional(), kind: z.enum(['gym', 'pool', 'other']).optional(),
}).strict();
export const loginSchema = z.object({ email: z.string().trim().toLowerCase().pipe(z.email()), password: z.string().min(1).max(72) }).strict();
export const facilitySchema = z.object({ name: str(100), kind: z.enum(['gym', 'pool', 'other']), city: str(80), address: str().optional(), description: str(2000).optional(), services: z.array(str(50)).max(20).default([]) }).strict();
export const membershipSchema = z.object({ facility: id }).strict();
export const decisionSchema = z.object({ status: z.enum(['accepted', 'rejected']) }).strict();
export const coachingSchema = z.object({ userId: id, facility: id }).strict();
export const exerciseSchema = z.object({ name: str(100), description: str(2000).optional(), muscles: z.array(str(40)).max(15).default([]) }).strict();
const count = z.number().int().min(0).max(10000).optional();
export const trainingSchema = z.object({
  athlete: id, title: z.string().trim().max(100).optional(), notes: z.string().trim().max(2000).optional(),
  items: z.array(z.object({ _id: id.optional(), name: str(100), muscles: str(100).optional(), day: z.enum(DAYS), sets: count, reps: count, weightKg: z.number().min(0).max(1000).optional(), restSeconds: count, notes: str(300).optional() }).strict()).max(100),
}).strict();
export const nutritionSchema = z.object({
  athlete: id, title: z.string().trim().max(100).optional(), instructions: z.string().trim().max(2000).optional(),
  meals: z.array(z.object({ _id: id.optional(), name: str(60), time: z.string().max(5).optional(), food: str(300), calories: count }).strict()).max(20),
}).strict();
export const doneSchema = z.object({ kind: z.enum(['workout', 'meal']), item: id, day: z.iso.date(), done: z.boolean() }).strict();
export const messageSchema = z.object({ with: id, body: str(2000) }).strict();
export const reviewSchema = z.object({ facility: id, rating: z.number().int().min(1).max(5), comment: str(1000).optional() }).strict();
// Classes saved before end times existed have no "end".
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
export const scheduleSchema = z.object({
  schedule: z.array(z.object({ day: z.enum(DAYS), start: time, end: time.optional(), name: str(60), audience: z.enum(AUDIENCES), full: z.boolean() }).strict()
    .refine(c => !c.end || c.end > c.start, 'The end time must be after the start time.')).max(100),
}).strict();
export const locationSchema = z.object({ lat: z.number().min(-90).max(90), lon: z.number().min(-180).max(180), address: str().optional() }).strict();
export const assignSchema = z.object({ athlete: id, coach: id.nullable() }).strict();
export const weightSchema = z.object({ day: z.iso.date(), weightKg: z.number().min(20).max(300) }).strict();
export const feedbackSchema = z.object({ day: z.iso.date(), rating: z.number().int().min(1).max(5), comment: z.string().trim().max(500).optional() }).strict();
export const replySchema = z.object({ id, reply: str(500) }).strict();
