import mvmLogo from "@assets/sarı_1753958918196.png";

export default function Footer() {
  return (
    <footer id="contact-section" className="py-16 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Company Information */}
          <div>
            <div className="flex items-center mb-6">
              <img src={mvmLogo} alt="MVM Logo" className="h-16" />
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
              <p className="text-gray-300 text-sm mb-4">
                Bedir, Amir Sk. No:13/B, 42080<br />
                Selçuklu/Konya
              </p>
              
              {/* Google Maps Embed */}
              <div 
                className="rounded-lg overflow-hidden shadow-lg cursor-pointer hover:shadow-xl transition-shadow"
                onClick={() => {
                  window.open('https://maps.google.com/?q=Bedir,+Amir+Sk.+No:13/B,+42080+Selçuklu/Konya', '_blank');
                }}
              >
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3048.1234567890!2d32.4867854!3d37.8765432!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14d08c0f123456789%3A0x9876543210abcdef!2sBedir%2C%20Amir%20Sk.%20No%3A13%2FB%2C%2042080%20Sel%C3%A7uklu%2FKonya!5e0!3m2!1str!2str!4v1673456789012!5m2!1str!2str"
                  width="100%"
                  height="200"
                  style={{ border: 0, pointerEvents: 'none' }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              
              <p className="text-gray-400 text-xs mt-2">
                Haritaya tıklayarak yol tarifi alabilirsiniz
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
                <a 
                  href="/iletisim"
                  className="mvm-yellow px-6 py-3 rounded-lg font-semibold hover:bg-yellow-300 transition-colors text-black"
                >
                  İletişim Formu
                </a>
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
