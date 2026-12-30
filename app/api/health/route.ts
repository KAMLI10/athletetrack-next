import { connectDB } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await connectDB();
    return Response.json({ database: 'connected' });
  } catch (error) {
    console.error(error);
    return Response.json({ database: 'unavailable' }, { status: 503 });
  }
}
