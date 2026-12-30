import { Notification } from '../models';

type Kind = 'membership' | 'coaching' | 'message' | 'program' | 'feedback';

// Adds a notification. While the same one is still unread, it is only moved to the top.
export async function notify(user: unknown, kind: Kind, body: string, from?: string) {
  try {
    const same = { user: String(user), kind, body, from: from ?? null, readAt: null };
    await Notification.updateOne(same, { $set: { body } }, { upsert: true });
  } catch (e) { console.error(e); } // A failed notification must not cancel the action itself.
}
