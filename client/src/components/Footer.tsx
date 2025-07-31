import mvmLogo from "@assets/mvmlogosiyah_1753957388539.png";

export default function Footer() {
  return (
    <footer className="py-16 bg-black border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Company Information */}
          <div>
            <div className="flex items-center mb-6">
              <img src={mvmLogo} alt="MVM Logo" className="h-12 mr-4" />
              <span className="text-white text-xl font-semibold">GAYRİMENKUL</span>
            </div>
            <div className="text-sm leading-relaxed space-y-4 text-gray-300">
              <p>
                MVM Gayrimenkul, Veli Vural, Mesut Öğütçü ve Muhammed Işık'ın liderliğinde, 
                güvene dayalı konut, arsa, ticari alan hizmetleri ve yatırım projelerini 
                müşterilerimizle buluşturmaktadır.
              </p>
              <p>
                Kurulduğumuzdan bu yana; müşteri memnuniyetini sadece mülk değil, aynı zamanda 
                bir yaşam tarzı ve kazançlı gelecek sunmayı hedefliyoruz.
              </p>
              <p>
                Her biri kendi alanında deneyimli kurucu ortaklarımızın rehberliğinde, 
                sektördeki gelişmeleri yakından takip ederek, müşterilerimize en kaliteli 
                hizmeti sunmaya devam ediyoruz.
              </p>
            </div>
          </div>
          
          {/* Contact Information */}
          <div>
            <div className="mb-8">
              <h3 className="mvm-yellow-text font-bold text-lg mb-4">Konum</h3>
              <p className="text-gray-300 text-sm">
                Bedir, Amir Sk. No:13/B, 42080<br />
                Selçuklu/Konya
              </p>
            </div>
            
            <div className="mb-8">
              <h3 className="mvm-yellow-text font-bold text-lg mb-4">İletişim</h3>
              <p className="text-gray-300 text-lg font-semibold">444 68 63</p>
            </div>
            
            <div>
              <h3 className="text-white font-bold text-3xl leading-tight">
                BİZİMLE<br />
                İLETİŞİME<br />
                GEÇİN
              </h3>
              <div className="flex space-x-4 mt-6">
                <button className="mvm-yellow px-6 py-3 rounded-lg font-semibold hover:bg-yellow-300 transition-colors">
                  İletişim Formu
                </button>
                <a 
                  href="tel:4446863" 
                  className="border mvm-yellow-border mvm-yellow-text px-6 py-3 rounded-lg font-semibold hover:bg-mvm-yellow hover:text-black transition-colors"
                >
                  Hemen Ara
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
