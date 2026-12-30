// Shows public/float/<name>.jpg when you add it, and the drawing until then.
const cards = [
  ['gym', 'Strength training', 'left-0 top-0 w-[62%] -rotate-3', '0s'],
  ['pool', 'Swimming', 'right-0 top-[27%] w-[58%] rotate-3', '-2s'],
  ['kickbox', 'Kickboxing', 'bottom-0 left-[8%] w-[56%] -rotate-2', '-4s'],
];
export default function Floating() {
  return (
    <div className="relative mx-auto h-[24rem] w-full max-w-md lg:h-[30rem]">
      {cards.map(([name, label, place, delay]) => (
        <div key={name} className={`absolute ${place}`}>
          <figure className="float overflow-hidden rounded-2xl border border-white/20 shadow-2xl shadow-black/60" style={{ animationDelay: delay }}>
            <div role="img" aria-label={label} className="aspect-[4/3] bg-cover bg-center" style={{ backgroundImage: `url('/float/${name}.jpg'), url('/float/${name}.svg')` }} />
            <figcaption className="bg-slate-950/90 px-3 py-2 text-sm font-medium text-white">{label}</figcaption>
          </figure>
        </div>
      ))}
    </div>
  );
}
