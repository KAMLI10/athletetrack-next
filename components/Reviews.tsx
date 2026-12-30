'use client';
import { useState } from 'react';
import { useStore } from '@/components/store';
import { Card, Button, field } from './ui';

export default function Reviews() {
  const { data, update } = useStore();
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const mine = data.reviews[0];
  return (<Card title="Rate your gym">
    {mine ? <p>You gave {mine.rating} ★. {mine.text}</p> : <div className="grid gap-2">
      <select aria-label="Rating" className={field} value={rating} onChange={e => setRating(Number(e.target.value))}>{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} ★</option>)}</select>
      <textarea aria-label="Review" placeholder="What should other athletes know?" className={field} value={text} onChange={e => setText(e.target.value)} />
      <Button onClick={() => update({ reviews: [{ rating, text }] })}>Post review</Button>
    </div>}
  </Card>);
}
