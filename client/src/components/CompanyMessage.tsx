import mvmLogoPath from "@assets/mvmlogosiyah_1753957388539.png";

export default function CompanyMessage() {
  return (
    <section className="py-16">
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
              <div className="relative bg-gradient-to-br from-gray-900 via-black to-gray-800 aspect-video flex flex-col items-center justify-center">
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute inset-0" style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23FFD700' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                    backgroundSize: '60px 60px'
                  }}></div>
                </div>
                
                {/* Company Logo */}
                <div className="relative z-10 text-center mb-6">
                  <img 
                    src={mvmLogoPath} 
                    alt="MVM Gayrimenkul Logo" 
                    className="h-16 mx-auto mb-4"
                  />
                  <h3 className="text-2xl font-bold text-white mb-2">MVM GAYRİMENKUL</h3>
                  <p className="text-mvm-yellow font-semibold text-lg">TANITIM FİLMİ</p>
                </div>
                
                {/* Professional Video Thumbnail */}
                <div className="relative z-10 w-full h-32 bg-gradient-to-r from-mvm-yellow/20 to-transparent rounded-lg mx-8 mb-6 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-mvm-yellow rounded-full flex items-center justify-center mx-auto mb-2 shadow-lg">
                      <svg className="w-6 h-6 text-black fill-current ml-0.5" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z"/>
                      </svg>
                    </div>
                    <p className="text-white text-sm font-medium">Tanıtım Videosunu İzleyin</p>
                  </div>
                </div>
                
                {/* Features */}
                <div className="relative z-10 grid grid-cols-3 gap-4 text-center text-xs text-gray-300 px-6">
                  <div>
                    <div className="text-mvm-yellow font-bold">15+</div>
                    <div>Yıl Tecrübe</div>
                  </div>
                  <div>
                    <div className="text-mvm-yellow font-bold">500+</div>
                    <div>Mutlu Müşteri</div>
                  </div>
                  <div>
                    <div className="text-mvm-yellow font-bold">24/7</div>
                    <div>Hizmet</div>
                  </div>
                </div>
                
                {/* Hover Effect Overlay */}
                <div className="absolute inset-0 bg-mvm-yellow/10 opacity-0 hover:opacity-100 transition-opacity duration-300 cursor-pointer flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-20 h-20 bg-mvm-yellow/90 rounded-full flex items-center justify-center mx-auto mb-4 transform hover:scale-110 transition-transform duration-300">
                      <svg className="w-8 h-8 text-black fill-current ml-1" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z"/>
                      </svg>
                    </div>
                    <p className="text-white font-bold">Video İzle</p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Video Info */}
            <div className="mt-4 text-center">
              <p className="text-gray-400 text-sm">
                Firmamızın hikayesi, değerleri ve hizmetlerimiz hakkında detaylı bilgi için tanıtım filmimizi izleyebilirsiniz.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
