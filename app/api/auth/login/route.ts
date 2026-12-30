import { loginSchema } from '@/validations';
import { checkLogin } from '@/services/auth';
import { createSession, home } from '@/lib/auth';

export async function POST(request: Request) {
  const input = loginSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ error: 'Enter your email and password.' }, { status: 400 });
  try {
    const user = await checkLogin(input.data.email, input.data.password);
    if (!user) return Response.json({ error: 'Wrong email or password.' }, { status: 401 });
    await createSession(user.id);
    return Response.json({ redirect: home(user.role) });
  } catch (e) {
    console.error(e);
    return Response.json({ error: 'Something went wrong. Try again.' }, { status: 500 });
  }
}
