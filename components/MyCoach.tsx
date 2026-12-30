import { CoachAthlete, Membership, User } from '@/models';

type Coach = { name: string; email: string; profile?: { phone?: string }; coachProfile?: { speciality?: string } };

// Athlete dashboard: the coach the club assigned.
export default async function MyCoach({ userId }: { userId: string }) {
  const link = await CoachAthlete.findOne({ athlete: userId, status: 'accepted' }).populate({ path: 'coach', select: 'name email profile.phone coachProfile.speciality', model: User }).lean();
  const stillMember = link && (await Membership.exists({ user: userId, facility: link.facility, status: 'accepted' }));
  const coach = stillMember ? (link.coach as unknown as Coach | null) : null;
  return (
    <section className="rounded-xl border border-line bg-card p-4">
      <h2 className="text-xl">My coach</h2>
      {coach ? <><p className="mt-1 font-semibold">{coach.name} <span className="font-normal text-mute">{coach.coachProfile?.speciality}</span></p>
        <p className="text-sm">{[coach.profile?.phone, coach.email].filter(Boolean).join(' · ')}</p></>
        : <p className="mt-1 text-mute">No coach yet. Your club will assign one.</p>}
    </section>
  );
}
