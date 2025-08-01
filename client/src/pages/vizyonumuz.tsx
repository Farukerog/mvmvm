import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function VisionPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 text-white">
      <Header />

      {/* Hero */}
      <section className="pt-32 pb-20 text-center relative">
        <div className="absolute inset-0 bg-[url('/pattern.svg')] opacity-5 bg-center bg-cover" />
        <div className="relative z-10 max-w-3xl mx-auto px-4">
          <h1 className="text-5xl font-extrabold mb-4 text-mvm-yellow">Vizyonumuz</h1>
          <p className="text-lg text-gray-300">
            Gayrimenkul sektöründe lider ve öncü marka olarak, sürdürülebilir ve yenilikçi çözümlerle değer üretmek.
          </p>
        </div>
      </section>

      {/* İçerik */}
      <section className="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <div className="bg-white text-black p-8 rounded-3xl shadow-2xl">
          <h2 className="text-2xl font-bold mb-4">Geleceğe Bakışımız</h2>
          <p className="text-gray-700 leading-relaxed">
            Vizyonumuz, sadece bugünün değil geleceğin gayrimenkul ihtiyaçlarını da öngörerek, müşterilerimize güvenilir, yenilikçi ve yüksek katma değerli hizmetler sunmaktır. Dijitalleşen dünyada güçlü bir teknoloji altyapısı ile sektörde fark yaratmayı hedefliyoruz.
          </p>
        </div>

        <div className="bg-[#F5F5F5] text-black p-8 rounded-3xl shadow-xl">
          <h2 className="text-2xl font-bold mb-4">Odak Noktalarımız</h2>
          <ul className="list-disc list-inside text-gray-700 space-y-2">
            <li>Teknoloji ve dijital dönüşüm</li>
            <li>Sürdürülebilirlik ve çevre duyarlılığı</li>
            <li>Müşteri deneyiminde mükemmellik</li>
            <li>Yatırımcılara uzun vadeli değer sağlamak</li>
          </ul>
        </div>
      </section>

      <Footer />
    </div>
  );
}
