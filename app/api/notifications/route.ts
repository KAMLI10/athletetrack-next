import { currentUser } from '@/lib/auth';
import { fail } from '@/lib/api';
import { Notification } from '@/models';

// The logged-in user's own notifications only.
export async function GET() {
  const me = await currentUser();
  if (!me) return fail('Log in first.', 401);
  const [list, unread, messages] = await Promise.all([
    Notification.find({ user: me.id }).sort({ updatedAt: -1 }).limit(15).lean(),
    Notification.countDocuments({ user: me.id, readAt: null }),
    Notification.countDocuments({ user: me.id, kind: 'message', readAt: null }),
  ]);
  return Response.json({ unread, messages, items: list.map(n => ({ id: String(n._id), kind: n.kind, body: n.body, read: Boolean(n.readAt), at: (n as { updatedAt?: Date }).updatedAt })) });
}

// Mark all as read.
export async function PATCH() {
  const me = await currentUser();
  if (!me) return fail('Log in first.', 401);
  await Notification.updateMany({ user: me.id, readAt: null }, { readAt: new Date() }, { timestamps: false });
  return Response.json({ ok: true });
}
