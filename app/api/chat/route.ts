import { fail, userWithRole } from '@/lib/api';
import { activeLinks } from '@/lib/coaching';
import { notify } from '@/lib/notify';
import { Conversation, Message, Notification, User } from '@/models';
import { messageSchema } from '@/validations';

// Only a coach and the athletes assigned to them can talk.
async function session() {
  const me = await userWithRole('athlete', 'coach');
  if (me instanceof Response) return me;
  const links = await activeLinks(me.role === 'coach' ? { coach: me.id } : { athlete: me.id });
  const other = (l: (typeof links)[number]) => String(me.role === 'coach' ? l.athlete : l.coach);
  return { me, links, other };
}

// Without ?with= the list of contacts, with it the conversation with that person.
export async function GET(request: Request) {
  const s = await session();
  if (s instanceof Response) return s;
  const { me, links, other } = s;
  const withId = new URL(request.url).searchParams.get('with');

  if (!withId) {
    const users = await User.find({ _id: { $in: links.map(other) } }).select('name').sort({ name: 1 }).lean();
    const contacts = await Promise.all(users.map(async u => {
      const link = links.find(l => other(l) === String(u._id))!;
      const talk = await Conversation.findOne({ link: link._id }).select('_id').lean();
      const unread = talk ? await Message.countDocuments({ conversation: talk._id, sender: { $ne: me.id }, readAt: null }) : 0;
      return { id: String(u._id), name: u.name, unread };
    }));
    return Response.json({ contacts });
  }

  const link = links.find(l => other(l) === withId);
  if (!link) return fail('You cannot talk to this person.', 403);
  const talk = await Conversation.findOne({ link: link._id }).select('_id').lean();
  if (!talk) return Response.json({ messages: [] });
  await Promise.all([
    Message.updateMany({ conversation: talk._id, sender: withId, readAt: null }, { readAt: new Date() }),
    Notification.updateMany({ user: me.id, kind: 'message', from: withId, readAt: null }, { readAt: new Date() }),
  ]);
  const list = await Message.find({ conversation: talk._id }).sort({ createdAt: -1 }).limit(100).lean();
  return Response.json({ messages: list.reverse().map(m => ({ id: String(m._id), body: m.body, mine: String(m.sender) === me.id, at: (m as { createdAt?: Date }).createdAt })) });
}

export async function POST(request: Request) {
  const s = await session();
  if (s instanceof Response) return s;
  const { me, links, other } = s;
  const data = messageSchema.safeParse(await request.json().catch(() => null));
  if (!data.success) return fail('Write a message of up to 2000 characters.', 400);
  const link = links.find(l => other(l) === data.data.with);
  if (!link) return fail('You cannot talk to this person.', 403);
  const talk = await Conversation.findOneAndUpdate({ link: link._id }, { coach: link.coach, athlete: link.athlete }, { upsert: true, returnDocument: 'after' });
  await Message.create({ conversation: talk!._id, sender: me.id, body: data.data.body });
  await notify(data.data.with, 'message', `New message from ${me.name}`, me.id);
  return Response.json({ ok: true }, { status: 201 });
}
