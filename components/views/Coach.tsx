'use client';
import { useState } from 'react';
import { useStore } from '@/components/store';
import Nutrition from '@/components/Nutrition';
import { Card, Stat, Bar, Button, Chat, field } from '@/components/ui';

export default function Coach() {
  const { data, update } = useStore();
  const [name, setName] = useState('');
  const [detail, setDetail] = useState('');
  const [muscles, setMuscles] = useState('');
  const mine = data.athletes.filter(a => a.coach === 'Amine K.' && a.status === 'active');
  const add = () => {
    if (!name.trim()) return;
    update({ exercises: [...data.exercises, { id: Date.now(), name, muscles, detail, done: false }] });
    setName(''); setDetail(''); setMuscles('');
  };
  return (<div className="grid gap-4">
    <h1 className="text-3xl">Programmes <span className="text-base text-mute">(example data)</span></h1>
    <div className="grid gap-4 sm:grid-cols-2"><Stat label="Assigned athletes" value={mine.length} /><Stat label="Exercises in Yacine’s programme" value={data.exercises.length} /></div>
    <div className="grid gap-4 lg:grid-cols-2">
      <Card title="Your athletes">{mine.map(a => <div key={a.id} className="mb-4"><p className="mb-1"><b>{a.name}</b> <span className="text-mute">{a.goal}, {a.progress}%</span></p><Bar value={a.progress} /></div>)}</Card>
      <Card title="Add to Yacine’s programme"><div className="grid gap-2">
        <input className={field} aria-label="Exercise name" placeholder="Exercise name" value={name} onChange={e => setName(e.target.value)} />
        <input className={field} aria-label="Muscles" placeholder="Muscles trained" value={muscles} onChange={e => setMuscles(e.target.value)} />
        <input className={field} aria-label="Sets, reps and rest" placeholder="Sets, reps, weight, rest" value={detail} onChange={e => setDetail(e.target.value)} />
        <Button onClick={add} disabled={!name.trim()}>Add exercise</Button>
      </div></Card>
      <Card title="Current programme">{data.exercises.map(x => <p key={x.id} className="flex justify-between gap-3 border-b border-line py-2"><span><b>{x.name}</b> <span className="text-mute">{x.detail}</span></span><button className="underline" onClick={() => update({ exercises: data.exercises.filter(e => e.id !== x.id) })}>Remove</button></p>)}</Card>
      <Nutrition />
      <Chat me="coach" />
    </div>
  </div>);
}
