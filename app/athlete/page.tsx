import { requireRole } from '@/lib/auth';
import Waiting from '@/components/Waiting';
import { Membership } from '@/models';
import MyCoach from '@/components/MyCoach';
import MyPlan from '@/components/MyPlan';

export default async function Page() {
  const user = await requireRole('athlete');
  // The dashboard opens only after a club has accepted the account.
  return (await Membership.exists({ user: user.id, status: 'accepted' })) ? <div className="grid gap-8"><MyCoach userId={user.id} /><MyPlan /></div> : <Waiting />;
}
