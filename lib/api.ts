import { currentUser } from './auth';
import { Facility } from '../models';

export const fail = (error: string, status: number) => Response.json({ error }, { status });

// Returns the logged-in user if they have the role, otherwise an error response.
export async function userWithRole(...roles: string[]) {
  const me = await currentUser();
  if (!me) return fail('Log in first.', 401);
  return roles.includes(me.role) ? me : fail('You are not allowed to do this.', 403);
}
// The club that belongs to the logged-in director.
export async function myClub() {
  const me = await userWithRole('director');
  if (me instanceof Response) return me;
  return (await Facility.findOne({ director: me.id })) ?? fail('No club is linked to this account.', 404);
}
