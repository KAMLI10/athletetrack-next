import { CoachAthlete, Membership } from '../models';

// The accepted coaching links where the athlete is still a member of that club.
export async function activeLinks(filter: { coach?: string; athlete?: string }) {
  const links = await CoachAthlete.find({ ...filter, status: 'accepted' }).lean();
  const member = await Promise.all(links.map(l => Membership.exists({ user: l.athlete, facility: l.facility, status: 'accepted' })));
  return links.filter((_, i) => member[i]);
}
