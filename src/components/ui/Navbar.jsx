export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-8 py-6 mix-blend-difference text-white">
      <span className="text-lg font-semibold tracking-wide">LOZTWINGZ</span>
      <div className="flex gap-8 text-sm uppercase tracking-widest">
        <a href="#about">About</a>
        <a href="#projects">Projects</a>
        <a href="#clients">Clients</a>
        <a href="#contact">Contact</a>
      </div>
    </nav>
  );
}
