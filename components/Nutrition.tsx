'use client';
import { useState } from 'react';
import { useStore } from '@/components/store';
import { Card, Button, field } from './ui';

export default function Nutrition() {
  const { data, update } = useStore();
  const [name, setName] = useState('');
  const [food, setFood] = useState('');
  const [kcal, setKcal] = useState('');
  const add = () => { update({ meals: [...data.meals, { name, food, kcal: Number(kcal) }] }); setName(''); setFood(''); setKcal(''); };
  return (<Card title="Nutrition plan">
    <p className="mb-3 text-mute">Only for appropriately qualified professionals.</p>
    {data.meals.map((m, i) => <p key={i} className="flex justify-between gap-3 border-b border-line py-2"><span><b>{m.name}</b> {m.food}, {m.kcal} kcal</span><button className="underline" onClick={() => update({ meals: data.meals.filter((_, j) => j !== i) })}>Remove</button></p>)}
    <div className="mt-3 grid gap-2">
      <input aria-label="Meal" placeholder="Meal name" className={field} value={name} onChange={e => setName(e.target.value)} />
      <input aria-label="Food" placeholder="Foods and quantities" className={field} value={food} onChange={e => setFood(e.target.value)} />
      <input aria-label="Calories" type="number" min="0" placeholder="Calories" className={field} value={kcal} onChange={e => setKcal(e.target.value)} />
      <Button onClick={add} disabled={!name.trim() || !food.trim() || !(Number(kcal) > 0)}>Add meal</Button>
    </div>
  </Card>);
}
