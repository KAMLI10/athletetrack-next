import { CoachAthlete, Membership, User } from '@/models';
import { ageFrom } from '@/lib/age';

type Athlete = { _id: string; name: string; email: string; profile?: { birthDate?: Date; phone?: string; heightCm?: number; weightKg?: number; level?: string; goal?: string; health?: string; emergencyName?: string; emergencyPhone?: string } };

// Coach dashboard: the athletes the club assigned to this coach.
export default async function MyAthletes({ userId }: { userId: string }) {
  const links = await CoachAthlete.find({ coach: userId, status: 'accepted' }).populate({ path: 'athlete', select: 'name email profile', model: User }).lean();
  // Only athletes who are still members of that club.
  const active = await Promise.all(links.map(l => Membership.exists({ user: (l.athlete as unknown as Athlete)?._id, facility: l.facility, status: 'accepted' })));
  const athletes = links.filter((_, i) => active[i]).map(l => l.athlete as unknown as Athlete);
  return (
    <section>
      <h1 className="mb-3 text-3xl">My athletes ({athletes.length})</h1>
      {!athletes.length && <p className="text-mute">No athlete yet. Your club manager assigns them to you.</p>}
      <div className="grid gap-4 md:grid-cols-2">{athletes.map(a => {
        const p = a.profile ?? {};
        return <article key={String(a._id)} className="rounded-xl border border-line bg-card p-4">
          <h2 className="text-xl">{a.name}</h2>
          <p className="text-sm text-mute">{[ageFrom(p.birthDate) !== null && `${ageFrom(p.birthDate)} years old`, p.heightCm && `${p.heightCm} cm`, p.weightKg && `${p.weightKg} kg`, p.level].filter(Boolean).join(' · ')}</p>
          {p.goal && <p className="mt-2"><b>Goal:</b> {p.goal}</p>}
          <p className={p.health ? 'mt-1 text-amber-500' : 'mt-1'}><b>Health:</b> {p.health || 'Nothing reported'}</p>
          <p className="mt-2 text-sm">{[p.phone, a.email].filter(Boolean).join(' · ')}</p>
          {p.emergencyName && <p className="text-sm text-mute">Emergency: {p.emergencyName}, {p.emergencyPhone}</p>}
        </article>;
      })}</div>
    </section>
  );
}
