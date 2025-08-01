import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function MissionPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 text-white">
      <Header />

      {/* Hero */}
      <section className="pt-32 pb-20 text-center relative">
        <div className="absolute inset-0 bg-[url('/pattern.svg')] opacity-5 bg-center bg-cover" />
        <div className="relative z-10 max-w-3xl mx-auto px-4">
          <h1 className="text-5xl font-extrabold mb-4 text-mvm-yellow">Misyonumuz</h1>
          <p className="text-lg text-gray-300">
            Müşterilerimize en yüksek kalitede hizmet sunarak gayrimenkul sektöründe güvenin simgesi olmak.
          </p>
        </div>
      </section>

      {/* İçerik */}
      <section className="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <div className="bg-white text-black p-8 rounded-3xl shadow-2xl">
          <h2 className="text-2xl font-bold mb-4">Değerlerimiz</h2>
          <ul className="list-disc list-inside text-gray-700 space-y-2">
            <li>Şeffaflık ve güven</li>
            <li>Müşteri odaklı yaklaşım</li>
            <li>Profesyonellik ve etik çalışma ilkeleri</li>
            <li>Sürekli gelişim ve yenilikçilik</li>
          </ul>
        </div>

        <div className="bg-[#F5F5F5] text-black p-8 rounded-3xl shadow-xl">
          <h2 className="text-2xl font-bold mb-4">Hedefimiz</h2>
          <p className="text-gray-700 leading-relaxed">
            MVM Gayrimenkul olarak Konya'da lider gayrimenkul firması olmanın ötesinde, sektörde fark yaratan çözümlerle hem bireysel hem de kurumsal müşterilerimize değer katmak istiyoruz.
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
}
