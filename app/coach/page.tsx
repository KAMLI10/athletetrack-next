import { requireRole } from '@/lib/auth';
import Waiting from '@/components/Waiting';
import { Membership } from '@/models';
import MyAthletes from '@/components/MyAthletes';
import Programmes from '@/components/Programmes';

export default async function Page() {
  const user = await requireRole('coach');
  // The dashboard opens only after a club has accepted the account.
  return (await Membership.exists({ user: user.id, status: 'accepted' })) ? <div className="grid gap-8"><MyAthletes userId={user.id} /><Programmes /></div> : <Waiting />;
}
