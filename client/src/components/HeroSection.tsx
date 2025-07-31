export default function HeroSection() {
  return (
    <section className="relative h-screen flex items-center justify-center">
      <div className="absolute inset-0 hero-background"></div>
      <div className="absolute inset-0 bg-black bg-opacity-40"></div>
      <div className="relative z-10 text-center">
        <h1 className="hero-title text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight">
          Konya'da Emlak Sektörünün<br />Öncü Firması
        </h1>
      </div>
    </section>
  );
}
