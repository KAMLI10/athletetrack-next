import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { ContactMessage } from '@/models';

const input = z.object({ name: z.string().trim().min(1).max(80), email: z.email(), message: z.string().trim().min(10).max(2000) }).strict();

export async function POST(request: Request) {
  const data = input.safeParse(await request.json().catch(() => null));
  if (!data.success) return Response.json({ error: 'Check the fields.' }, { status: 400 });
  await connectDB();
  await ContactMessage.create(data.data);
  return Response.json({ ok: true }, { status: 201 });
}
