import { requireRole } from '@/lib/auth';
import View from '@/components/views/Admin';

export default async function Page() {
  await requireRole('admin');
  return <View />;
}
