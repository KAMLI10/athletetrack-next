export const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
export const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const AUDIENCES = ['mixed', 'women', 'men'] as const;
export const AUDIENCE_NAMES = { mixed: 'Mixed', women: 'Women only', men: 'Men only' };
export type Session = { day: (typeof DAYS)[number]; start: string; end?: string; name: string; audience: (typeof AUDIENCES)[number]; full: boolean };
export type Club = {
  id: string; name: string; city: string; address?: string; lat?: number; lon?: number; schedule: Session[];
  rating: { average: number; count: number };
  mine: { status: 'pending' | 'accepted' | 'rejected' | 'ended' | null; stars: number | null };
};
