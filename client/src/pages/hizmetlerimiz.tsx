import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 text-white">
      <Header />

      {/* Hero */}
      <section className="pt-32 pb-20 text-center relative">
        <div className="absolute inset-0 bg-[url('/pattern.svg')] opacity-5 bg-center bg-cover" />
        <div className="relative z-10 max-w-3xl mx-auto px-4">
          <h1 className="text-5xl font-extrabold mb-4 text-mvm-yellow">Hizmetlerimiz</h1>
          <p className="text-lg text-gray-300">
            MVM Gayrimenkul olarak sizlere sunduğumuz uzmanlık alanlarımız.
          </p>
        </div>
      </section>

      {/* Services Content */}
      <section className="max-w-5xl mx-auto px-4 py-12 space-y-10">
        <div className="bg-white text-black p-8 rounded-3xl shadow-xl">
          <h2 className="text-2xl font-bold mb-4">Gayrimenkul Danışmanlığı</h2>
          <p className="text-gray-700">
            Alım, satım ve kiralama süreçlerinde müşterilerimize en doğru çözümleri sunmak için uzman kadromuzla hizmet veriyoruz. İhtiyacınıza özel analiz ve yönlendirme ile güvenilir sonuçlar sağlıyoruz.
          </p>
        </div>

        <div className="bg-[#F5F5F5] text-black p-8 rounded-3xl shadow-xl">
          <h2 className="text-2xl font-bold mb-4">Yatırım Danışmanlığı</h2>
          <p className="text-gray-700">
            Yatırım yapmak isteyen bireysel ve kurumsal müşterilerimize, kısa ve uzun vadeli kazanç hedeflerine uygun fırsatlar sunarak rehberlik ediyoruz.
          </p>
        </div>

        <div className="bg-white text-black p-8 rounded-3xl shadow-xl">
          <h2 className="text-2xl font-bold mb-4">Gayrimenkul Değerleme</h2>
          <p className="text-gray-700">
            Uzman ekiplerimiz ile mülklerin gerçek piyasa değerini analiz ediyor ve tarafsız, güvenilir raporlamalarla sürecinize katkı sağlıyoruz.
          </p>
        </div>

        <div className="bg-[#F5F5F5] text-black p-8 rounded-3xl shadow-xl">
          <h2 className="text-2xl font-bold mb-4">Proje Geliştirme</h2>
          <p className="text-gray-700">
            Yeni projelerin planlama, fizibilite ve hayata geçirme aşamalarında uçtan uca destek vererek değer yaratan çözümler sunuyoruz.
          </p>
        </div>

        <div className="bg-white text-black p-8 rounded-3xl shadow-xl">
          <h2 className="text-2xl font-bold mb-4">Pazarlama Hizmetleri</h2>
          <p className="text-gray-700">
            Mülkünüzün en doğru kitleye ulaşması için dijital ve geleneksel pazarlama stratejileri geliştiriyor, etkili tanıtım kampanyaları düzenliyoruz.
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
}
