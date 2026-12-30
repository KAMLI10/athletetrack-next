import { requireRole } from '@/lib/auth';
import View from '@/components/views/Club';

export default async function Page() {
  await requireRole('director');
  return <View />;
}
