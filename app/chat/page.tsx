import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import Messages from '@/components/Messages';

export default async function Page() {
  const user = await currentUser();
  if (user?.role !== 'athlete' && user?.role !== 'coach') redirect('/login');
  return <div className={`as-${user.role}`}><Messages coach={user.role === 'coach'} /></div>;
}
