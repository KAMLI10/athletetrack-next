import { test } from 'node:test';
import assert from 'node:assert';
import { User, Review, CoachAthlete } from '../models';
import { registerSchema, trainingSchema } from '../validations';

const good = { name: 'Test', email: ' A@Example.com ', password: 'password123', role: 'athlete', facility: 'a'.repeat(24), phone: '0550 00 00 00', birthDate: '2000-05-10', gender: 'female',
  heightCm: '170', weightKg: '60', level: 'beginner', goal: 'Swim', emergencyName: 'Sam', emergencyPhone: '0551 00 00 00', consent: 'on' };

test('registration accepts valid data and cleans the email', () => assert.equal(registerSchema.parse(good).email, 'a@example.com'));
test('nobody can register as admin', () => assert.equal(registerSchema.safeParse({ ...good, role: 'admin' }).success, false));
test('athletes and coaches must choose a club', () => assert.equal(registerSchema.safeParse({ ...good, facility: undefined }).success, false));
test('short passwords are rejected', () => assert.equal(registerSchema.safeParse({ ...good, password: '123' }).success, false));
test('every exercise needs a name', () => assert.equal(trainingSchema.safeParse({ athlete: 'a'.repeat(24), items: [{ day: 'mon' }] }).success, false));
test('a user needs name, email, password and role', () => assert.deepEqual(Object.keys(new User({}).validateSync()!.errors).sort(), ['email', 'name', 'passwordHash', 'role']));
test('ratings stay between 1 and 5', () => assert.ok(new Review({ rating: 9 }).validateSync()!.errors.rating));
test('one accepted coach per athlete is indexed', () => assert.ok(CoachAthlete.schema.indexes().some(([, o]) => o.partialFilterExpression)));
