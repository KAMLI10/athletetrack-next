// Faint gym photo behind the blue pages.
export default function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('/hero-gym.jpg')" }} />
      </div>
      <div className="absolute inset-0 bg-bg/[.86]" />
    </div>
  );
}
