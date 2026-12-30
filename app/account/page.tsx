import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { Facility, User } from '@/models';
import Account from '@/components/views/Account';

export default async function Page() {
  const me = await currentUser();
  if (!me) redirect('/login');
  const user = await User.findById(me.id).lean();
  const club = me.role === 'director' ? await Facility.findOne({ director: me.id }).lean() : null;
  const p = user?.profile;
  // The form needs plain text values.
  const all = { name: me.name, ...p, birthDate: p?.birthDate?.toISOString().slice(0, 10), ...user?.coachProfile,
    facilityName: club?.name, city: club?.city, kind: club?.kind };
  const values = Object.fromEntries(Object.entries(all).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)]));
  return <Account role={me.role} email={user?.email ?? ''} values={values} />;
}
