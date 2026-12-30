'use client';
import { ReactNode, ButtonHTMLAttributes, useState } from 'react';
import { useStore } from '@/components/store';

export const Card = ({ title, children, className = '' }: { title?: string; children: ReactNode; className?: string }) => (
  <section className={`rise border-t-2 border-line bg-card p-5 ${className}`}>
    {title && <h2 className="mb-4 text-lg">{title}</h2>}{children}
  </section>
);
export const Button = (p: ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button {...p} className={`rounded-lg bg-accent px-4 py-2 font-semibold text-on transition hover:brightness-110 disabled:opacity-40 ${p.className ?? ''}`} />
);
export const Stat = ({ label, value }: { label: string; value: string | number }) => (
  <Card className="!border-t-accent"><p className="font-display text-4xl font-bold">{value}</p><p className="text-mute">{label}</p></Card>
);
export const Bar = ({ value }: { value: number }) => (
  <div role="progressbar" aria-valuenow={value} className="h-2 rounded bg-line"><div className="h-2 rounded bg-accent transition-all duration-500" style={{ width: `${value}%` }} /></div>
);
export const field = 'w-full rounded-md border border-line bg-bg px-3 py-2';

export function Chat({ me }: { me: 'coach' | 'athlete' }) {
  const { data, update } = useStore();
  const [text, setText] = useState('');
  const send = () => { if (text.trim()) { update({ messages: [...data.messages, { from: me, text }] }); setText(''); } };
  return (
    <Card title={me === 'coach' ? 'Chat with Yacine' : 'Chat with your coach'}>
      <div className="mb-3 flex max-h-64 flex-col gap-2 overflow-y-auto">
        {data.messages.map((m, i) => <p key={i} className={`max-w-[80%] rounded-lg px-3 py-2 ${m.from === me ? 'self-end bg-accent text-on' : 'self-start bg-line'}`}>{m.text}</p>)}
      </div>
      <div className="flex gap-2"><input aria-label="Message" className={field} value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} /><Button onClick={send}>Send</Button></div>
    </Card>
  );
}
