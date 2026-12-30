'use client';
const parts: [string, string][] = [
  ['chest', 'M42 42h36v18H42z'], ['lats', 'M40 62h8v24h-8zM72 62h8v24h-8z'],
  ['biceps', 'M26 46h12v26H26zM82 46h12v26H82z'], ['triceps', 'M22 74h12v24H22zM86 74h12v24H86z'],
  ['glutes', 'M42 90h36v16H42z'], ['quads', 'M42 110h16v45H42zM62 110h16v45H62z'],
];
export default function Muscles({ text }: { text: string }) {
  const t = text.toLowerCase();
  return (<div className="flex items-center gap-6">
    <svg viewBox="0 0 120 200" className="h-52" role="img" aria-label={`Muscles trained: ${text}`}>
      <circle cx="60" cy="22" r="14" className="fill-line" /><path d="M40 40h40v68H40zM42 108h16v85H42zM62 108h16v85H62z" className="fill-line" />
      {parts.map(([n, d]) => <path key={n} d={d} className={t.includes(n) ? 'fill-accent' : 'fill-line'} />)}
    </svg>
    <ul>{parts.map(([n]) => <li key={n} className={`capitalize ${t.includes(n) ? 'font-semibold' : 'text-mute line-through'}`}>{n}</li>)}</ul>
  </div>);
}
