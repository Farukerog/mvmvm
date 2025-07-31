export default function CompanyMessage() {
  return (
    <section className="py-16 bg-black">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Company Message */}
          <div>
            <h2 className="mvm-yellow-text text-xl font-bold mb-6">
              MVM GAYRİMENKUL'DEN SİZE ÖZEL BİR MESAJ
            </h2>
            <div className="text-sm leading-relaxed space-y-4">
              <p className="text-gray-300">Değerli Müşterilerimiz,</p>
              <p>
                Tanıtım videomuzun ilgiyle izlediğiniz ve bize zaman ayırdığınız için teşekkür ederiz. 
                Sizleri daha yakından bilgilendirmek adına firmamız hakkında bazı detayları paylaşmak istiyoruz.
              </p>
              <p>
                MVM Gayrimenkul, Konya merkezli olarak kurulmuş, sektörde yenilikçi ve güvenilir hizmet 
                anlayışıyla faaliyet gösteren bir gayrimenkul danışmanlık firmasıdır. İsmimiz, kurucu 
                ortaklarımız Muhammed Işık, Veli Vural ve Mesut Öğütçü'nün isimlerinin baş harflerinden oluşmaktadır.
              </p>
              <p>
                Gayrimenkul sektörü; güven, bilgi ve doğru yönlendirme gerektiren, aynı zamanda hayati 
                kararların verildiği bir alandır. Biz de MVM Gayrimenkul olarak bu sorumluluğun bilincindeyiz.
              </p>
              <p>
                Müşterilerimizin ihtiyaçlarını en doğru şekilde analiz ederek, onlara en uygun çözümleri 
                sunmayı kendimize ilke edindik.
              </p>
            </div>
          </div>
          
          {/* Promotional Video */}
          <div>
            <h2 className="mvm-yellow-text text-xl font-bold mb-6">
              MVM GAYRİMENKUL TANITIM FİLMİ:
            </h2>
            <div className="border-4 mvm-yellow-border rounded-lg overflow-hidden">
              <div className="relative bg-gray-900 aspect-video flex items-center justify-center">
                <img 
                  src="https://images.unsplash.com/photo-1497366216548-37526070297c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=450" 
                  alt="MVM Gayrimenkul Tanıtım Videosu" 
                  className="w-full h-full object-cover" 
                />
                <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
                  <button className="mvm-yellow rounded-full w-16 h-16 flex items-center justify-center hover:bg-yellow-300 transition-colors">
                    <i className="fas fa-play text-xl ml-1"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
