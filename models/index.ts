import { DAYS, AUDIENCES } from '../lib/planning';
import { ref, text, oneOf, schema, model } from './base';
import { Schema } from 'mongoose';

export const ROLES = ['athlete', 'coach', 'director', 'admin'] as const;
const STATUS = ['pending', 'accepted', 'rejected', 'ended'] as const;
const num = { type: Number, min: 0 };

// People and places
const user = schema({
  name: text(80), email: { ...text(120), lowercase: true, unique: true },
  passwordHash: { type: String, required: true, select: false },
  role: oneOf(ROLES),
  // Asked at registration. "health" is private: only the athlete's assigned coach sees it.
  profile: {
    birthDate: Date, gender: String, phone: String, heightCm: Number, weightKg: Number, level: String,
    goal: { type: String, maxlength: 200 }, health: { type: String, maxlength: 1000 },
    emergencyName: String, emergencyPhone: String, experienceYears: Number,
  },
  coachProfile: { speciality: text(100, false), qualification: text(200, false), bio: text(1000, false) },
});
export const User = model('User', user);

const facility = schema({
  director: ref('User'), name: text(100), kind: oneOf(['gym', 'pool', 'other']), city: text(80), address: text(200, false),
  description: text(2000, false), services: [String], images: [String],
  status: oneOf(['pending', 'verified', 'rejected'], 'pending'),
  lat: Number, lon: Number,
  // Weekly planning, filled in by the club.
  schedule: [{ day: oneOf(DAYS), start: text(5), end: text(5, false), name: text(60), audience: oneOf(AUDIENCES, 'mixed'), full: { type: Boolean, default: false } }],
});
facility.index({ status: 1, city: 1 });
export const Facility = model('Facility', facility);

const membership = schema({ user: ref('User'), facility: ref('Facility'), status: oneOf(STATUS, 'pending'), startsAt: Date, endsAt: Date });
membership.index({ user: 1, facility: 1 }, { unique: true });
membership.index({ facility: 1, status: 1 });
export const Membership = model('Membership', membership);

const coachAthlete = schema({ coach: ref('User'), athlete: ref('User'), facility: ref('Facility'), requestedBy: oneOf(['coach', 'athlete', 'director']), status: oneOf(STATUS, 'pending') });
coachAthlete.index({ coach: 1, athlete: 1, facility: 1 }, { unique: true });
// An athlete can have only one accepted coach per facility.
coachAthlete.index({ athlete: 1, facility: 1 }, { unique: true, partialFilterExpression: { status: 'accepted' } });
export const CoachAthlete = model('CoachAthlete', coachAthlete);

// Training and nutrition
const exercise = schema({ createdBy: ref('User'), name: text(100), description: text(2000, false), muscles: [String], mediaUrl: String });
export const Exercise = model('Exercise', exercise);

const training = schema({
  coach: ref('User'), athlete: ref('User'), title: text(100, false), notes: text(2000, false),
  items: [{ name: text(100), muscles: text(100, false), day: oneOf(DAYS), sets: num, reps: num, weightKg: num, restSeconds: num, notes: text(300, false) }],
});
training.index({ athlete: 1, createdAt: -1 });
export const TrainingProgram = model('TrainingProgram', training);

const nutrition = schema({
  coach: ref('User'), athlete: ref('User'), title: text(100, false), instructions: text(2000, false),
  meals: [{ name: text(60), time: String, food: text(300), calories: num }],
});
nutrition.index({ athlete: 1, createdAt: -1 });
export const NutritionProgram = model('NutritionProgram', nutrition);

// Communication
const conversation = schema({ link: { ...ref('CoachAthlete'), unique: true }, coach: ref('User'), athlete: ref('User') });
export const Conversation = model('Conversation', conversation);

const message = schema({ conversation: ref('Conversation'), sender: ref('User'), body: text(2000), readAt: Date });
message.index({ conversation: 1, createdAt: 1 });
export const Message = model('Message', message);

const notification = schema({ user: ref('User'), kind: oneOf(['membership', 'coaching', 'message', 'program', 'feedback']), body: text(300), from: ref('User', false), readAt: Date });
notification.index({ user: 1, createdAt: -1 });
export const Notification = model('Notification', notification);

// Results and reviews
// One document = one exercise or meal ticked as done on one day.
const progress = schema({ athlete: ref('User'), kind: oneOf(['workout', 'meal', 'weight', 'performance']), item: { type: Schema.Types.ObjectId }, day: String, value: num, unit: text(20, false), date: { type: Date, default: Date.now } });
progress.index({ athlete: 1, date: -1 });
progress.index({ athlete: 1, item: 1, day: 1 }, { unique: true, partialFilterExpression: { item: { $exists: true } } });
export const Progress = model('Progress', progress);

// How a session felt, sent by the athlete to the coach. One per day.
const feedback = schema({ athlete: ref('User'), coach: ref('User'), day: text(10), rating: { type: Number, required: true, min: 1, max: 5 }, comment: text(500, false), reply: text(500, false) });
feedback.index({ athlete: 1, day: 1 }, { unique: true });
export const Feedback = model('Feedback', feedback);

const review = schema({ user: ref('User'), facility: ref('Facility'), rating: { type: Number, required: true, min: 1, max: 5 }, comment: text(1000, false) });
review.index({ user: 1, facility: 1 }, { unique: true });
export const Review = model('Review', review);

const contactMessage = schema({ name: text(80), email: text(120), message: text(2000) });
export const ContactMessage = model('ContactMessage', contactMessage);
