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
            <div className="border-4 mvm-yellow-border rounded-lg overflow-hidden shadow-2xl">
              <div className="relative bg-gradient-to-br from-gray-900 via-black to-gray-800 aspect-video">
                {/* Background Image */}
                <div className="absolute inset-0">
                  <img 
                    src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080" 
                    alt="Real Estate Background"
                    className="w-full h-full object-cover opacity-30"
                  />
                  <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-black/60 to-black/80"></div>
                </div>
                
                {/* Content Overlay */}
                <div className="relative z-10 h-full flex flex-col items-center justify-center text-center p-8">
                  {/* Logo Section */}
                  <div className="mb-8">
                    <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-mvm-yellow/30">
                      <img 
                        src={mvmLogoPath} 
                        alt="MVM Gayrimenkul Logo" 
                        className="h-20 mx-auto mb-4 filter brightness-0 invert opacity-90"
                      />
                      <h3 className="text-3xl font-bold text-white mb-2 tracking-wide">MVM GAYRİMENKUL</h3>
                      <div className="w-16 h-1 bg-mvm-yellow mx-auto mb-3"></div>
                      <p className="text-mvm-yellow font-semibold text-xl">KURUMSAL TANITIM FİLMİ</p>
                    </div>
                  </div>
                  
                  {/* Play Button */}
                  <div className="mb-8">
                    <button className="group relative">
                      <div className="w-24 h-24 bg-mvm-yellow rounded-full flex items-center justify-center shadow-2xl transform group-hover:scale-110 transition-all duration-300 group-hover:shadow-mvm-yellow/50">
                        <svg className="w-10 h-10 text-black fill-current ml-1" viewBox="0 0 24 24">
                          <path d="M8 5v14l11-7z"/>
                        </svg>
                      </div>
                      <div className="absolute inset-0 rounded-full bg-mvm-yellow/20 animate-ping"></div>
                    </button>
                    <p className="text-white text-lg font-medium mt-4">Videoyu İzlemek İçin Tıklayın</p>
                  </div>
                  
                  {/* Company Stats */}
                  <div className="grid grid-cols-3 gap-8 text-center">
                    <div className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-white/10">
                      <div className="text-3xl font-bold text-mvm-yellow mb-1">15+</div>
                      <div className="text-white text-sm">Yıl Tecrübe</div>
                    </div>
                    <div className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-white/10">
                      <div className="text-3xl font-bold text-mvm-yellow mb-1">1000+</div>
                      <div className="text-white text-sm">Başarılı Satış</div>
                    </div>
                    <div className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-white/10">
                      <div className="text-3xl font-bold text-mvm-yellow mb-1">7/24</div>
                      <div className="text-white text-sm">Müşteri Hizmeti</div>
                    </div>
                  </div>
                </div>
                
                {/* Corner Decorations */}
                <div className="absolute top-4 left-4 w-8 h-8 border-l-2 border-t-2 border-mvm-yellow"></div>
                <div className="absolute top-4 right-4 w-8 h-8 border-r-2 border-t-2 border-mvm-yellow"></div>
                <div className="absolute bottom-4 left-4 w-8 h-8 border-l-2 border-b-2 border-mvm-yellow"></div>
                <div className="absolute bottom-4 right-4 w-8 h-8 border-r-2 border-b-2 border-mvm-yellow"></div>
              </div>
            </div>
            
            {/* Video Description */}
            <div className="mt-6 text-center">
              <div className="bg-gradient-to-r from-mvm-yellow/10 to-transparent rounded-lg p-4 border-l-4 border-mvm-yellow">
                <h4 className="text-white font-semibold mb-2">Tanıtım Filmimizde Neler Var?</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-300">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-mvm-yellow rounded-full"></span>
                    <span>Şirket Tarihçesi ve Vizyonumuz</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-mvm-yellow rounded-full"></span>
                    <span>Başarılı Projelerimiz</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-mvm-yellow rounded-full"></span>
                    <span>Müşteri Memnuniyet Hikayeleri</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-mvm-yellow rounded-full"></span>
                    <span>Profesyonel Hizmet Anlayışımız</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
