'use client';
import { useState } from 'react';
import { useStore } from '@/components/store';
import Muscles from '@/components/Muscles';
import Reviews from '@/components/Reviews';
import { Card, Stat, Bar, Chat } from '@/components/ui';

export default function Athlete() {
  const { data, update } = useStore();
  const [eaten, setEaten] = useState<string[]>([]);
  const done = data.exercises.filter(e => e.done).length;
  const pct = Math.round((done / (data.exercises.length || 1)) * 100);
  return (<div className="grid gap-4">
    <h1 className="text-3xl">Today’s training <span className="text-base text-mute">(example data)</span></h1>
    <div className="grid gap-4 sm:grid-cols-2"><Stat label="Exercises completed" value={`${done}/${data.exercises.length}`} /><Stat label="Calories planned" value={data.meals.reduce((s, m) => s + m.kcal, 0)} /></div>
    <div className="grid gap-4 lg:grid-cols-2">
      <Card title="Programme"><Bar value={pct} />
        {data.exercises.map(x => <label key={x.id} className="flex gap-3 border-b border-line py-3">
          <input type="checkbox" className="accent-[rgb(var(--accent))]" checked={x.done} onChange={() => update({ exercises: data.exercises.map(e => e.id === x.id ? { ...e, done: !e.done } : e) })} />
          <span><b>{x.name}</b><span className="block text-mute">{x.muscles}. {x.detail}</span></span>
        </label>)}
      </Card>
      <Card title="Nutrition">
        {data.meals.map(m => <label key={m.name} className="flex gap-3 border-b border-line py-3">
          <input type="checkbox" className="accent-[rgb(var(--accent))]" checked={eaten.includes(m.name)} onChange={() => setEaten(eaten.includes(m.name) ? eaten.filter(n => n !== m.name) : [...eaten, m.name])} />
          <span className="flex-1"><b>{m.name}</b><span className="block text-mute">{m.food}</span></span><span>{m.kcal} kcal</span>
        </label>)}
      </Card>
      <Card title="Muscles in your programme"><Muscles text={data.exercises.map(e => e.muscles).join(' ')} /></Card>
      <Reviews />
      <Card title="Weekly completion">
        <div className="flex h-40 items-end gap-2">{[60, 80, 40, 90, 70, 100, pct].map((v, i) => <div key={i} title={`${v}%`} className="flex-1 rounded-t bg-accent" style={{ height: `${v}%` }} />)}</div>
        <p className="mt-2 text-mute">Last 7 sessions, today on the right.</p>
      </Card>
      <Chat me="athlete" />
    </div>
  </div>);
}
