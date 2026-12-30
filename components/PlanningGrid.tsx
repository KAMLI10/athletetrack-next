import { DAYS, DAY_NAMES, AUDIENCE_NAMES, Session } from '@/lib/planning';

// Weekly table: one row per start time, one column per day.
export default function PlanningGrid({ sessions, actions }: { sessions: Session[]; actions?: (s: Session) => React.ReactNode }) {
  const slot = (s: Session) => (s.end ? `${s.start} – ${s.end}` : s.start);
  const times = [...new Set(sessions.map(slot))].sort();
  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-card">
      <table className="w-full min-w-[52rem] table-fixed text-sm">
        <thead><tr><th className="w-32 p-3 text-left text-mute">Time</th>{DAY_NAMES.map(d => <th key={d} className="p-3 text-left">{d}</th>)}</tr></thead>
        <tbody>{times.map(t => <tr key={t} className="border-t border-line align-top">
          <th className="p-3 text-left font-semibold text-accent">{t}</th>
          {DAYS.map(d => <td key={d} className="p-1.5">{sessions.filter(s => s.day === d && slot(s) === t).map((s, i) =>
            <div key={i} className={`mb-1 rounded-lg border border-line bg-bg p-2 ${s.full ? 'opacity-60' : ''}`}>
              <b className="block break-words">{s.name}</b>
              <span className={`block text-xs ${s.audience === 'women' ? 'text-pink-500' : 'text-mute'}`}>{AUDIENCE_NAMES[s.audience]}</span>
              <span className={`block text-xs font-semibold ${s.full ? 'text-red-500' : 'text-emerald-500'}`}>{s.full ? 'Full' : 'Places available'}</span>
              {actions?.(s)}
            </div>)}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
  );
}
