import bcrypt from 'bcryptjs';
import { connectDB } from '../lib/db';
import { User, Facility, Membership } from '../models';

type NewUser = { name: string; email: string; password: string; role: 'athlete' | 'coach' | 'director'; speciality?: string; qualification?: string; facilityName?: string; city?: string; facility?: string;
  address?: string; kind?: 'gym' | 'pool' | 'other'; consent?: 'on'; phone?: string; birthDate?: string; gender?: string; heightCm?: number; weightKg?: number; level?: string;
  goal?: string; health?: string; emergencyName?: string; emergencyPhone?: string; experienceYears?: number };

export async function registerUser({ name, email, role, password, speciality, qualification, facilityName, city, facility, address, kind, consent, ...profile }: NewUser) {
  const data = { name, email, role };
  await connectDB();
  await User.init(); // makes sure the unique email index exists
  if (data.role !== 'director' && !(await Facility.exists({ _id: facility, status: { $ne: 'rejected' } }))) throw new Error('CLUB_NOT_FOUND');
  const user = await User.create({ ...data, profile, passwordHash: await bcrypt.hash(password, 12), coachProfile: { speciality, qualification } });
  if (data.role === 'director') {
    try { await Facility.create({ director: user._id, name: facilityName, city, address, kind: kind ?? 'gym' }); }
    catch (e) { await user.deleteOne(); throw e; }
  }
  else {
    // The join request goes straight to the chosen club.
    try { await Membership.create({ user: user._id, facility }); }
    catch (e) { await user.deleteOne(); throw e; }
  }
  return { id: String(user._id), role: user.role };
}

export async function checkLogin(email: string, password: string) {
  await connectDB();
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) return null;
  return { id: String(user._id), role: user.role };
}
