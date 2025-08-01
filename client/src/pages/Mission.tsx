import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Target, Eye, Award, Users, Home, Building } from "lucide-react";

export default function Mission() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800">
      <Header />
      
      {/* Hero Section */}
      <div className="relative py-20 bg-gradient-to-r from-mvm-yellow to-yellow-400 mt-20">
        <div className="absolute inset-0 bg-black bg-opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-black mb-4">
            Misyonumuz
          </h1>
          <p className="text-xl text-black text-opacity-80 max-w-2xl mx-auto">
            Konya'da gayrimenkul sektöründe güvenilir liderlik
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-16">
        {/* Mission Statement */}
        <div className="text-center mb-16">
          <div className="bg-white rounded-2xl p-8 shadow-2xl">
            <div className="w-16 h-16 bg-mvm-yellow rounded-full flex items-center justify-center mx-auto mb-6">
              <Target className="w-8 h-8 text-black" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Misyonumuz</h2>
            <p className="text-lg text-gray-700 leading-relaxed max-w-4xl mx-auto">
              MVM Gayrimenkul olarak, Konya ve çevresinde yaşayan insanların gayrimenkul ihtiyaçlarını 
              en üst düzeyde karşılamak, güvenilir danışmanlık hizmeti sunmak ve her müşterimizin 
              hayallerindeki mülke kavuşmasını sağlamaktır. Sektörde edindiğimiz tecrübe ve güvenilirlikle, 
              gayrimenkul alım-satım ve kiralama süreçlerini müşterilerimiz için en kolay ve güvenli 
              hale getiriyoruz.
            </p>
          </div>
        </div>

        {/* Vision Statement */}
        <div className="text-center mb-16">
          <div className="bg-white rounded-2xl p-8 shadow-2xl">
            <div className="w-16 h-16 bg-mvm-yellow rounded-full flex items-center justify-center mx-auto mb-6">
              <Eye className="w-8 h-8 text-black" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Vizyonumuz</h2>
            <p className="text-lg text-gray-700 leading-relaxed max-w-4xl mx-auto">
              Konya'nın en güvenilir ve tercih edilen gayrimenkul danışmanlık şirketi olmak. 
              İnovatif yaklaşımlarımız, müşteri memnuniyeti odaklı hizmet anlayışımız ve 
              sektördeki derin bilgi birikimimizle, gayrimenkul sektöründe standartları 
              belirleyen öncü firma konumunda yer almayı hedefliyoruz.
            </p>
          </div>
        </div>

        {/* Values */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-white text-center mb-12">Değerlerimiz</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white rounded-2xl p-6 shadow-2xl text-center">
              <div className="w-12 h-12 bg-mvm-yellow rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-6 h-6 text-black" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Güvenilirlik</h3>
              <p className="text-gray-700">
                Müşterilerimizle olan ilişkilerimizde şeffaflık ve dürüstlük önceliğimizdir. 
                Her işlemde güven esasını koruruz.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-2xl text-center">
              <div className="w-12 h-12 bg-mvm-yellow rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-6 h-6 text-black" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Müşteri Odaklılık</h3>
              <p className="text-gray-700">
                Her müşterimizin benzersiz ihtiyaçlarını anlayıp, onlara özel çözümler 
                üretmek temel yaklaşımımızdır.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-2xl text-center">
              <div className="w-12 h-12 bg-mvm-yellow rounded-full flex items-center justify-center mx-auto mb-4">
                <Building className="w-6 h-6 text-black" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Profesyonellik</h3>
              <p className="text-gray-700">
                Sektördeki gelişmeleri yakından takip ederek, en güncel bilgi ve 
                teknolojilerle hizmet sunuyoruz.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-2xl text-center">
              <div className="w-12 h-12 bg-mvm-yellow rounded-full flex items-center justify-center mx-auto mb-4">
                <Home className="w-6 h-6 text-black" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Kalite</h3>
              <p className="text-gray-700">
                Sunduğumuz her hizmette yüksek kalite standartlarını koruyarak, 
                müşteri memnuniyetini en üst seviyede tutarız.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-2xl text-center md:col-span-2 lg:col-span-1">
              <div className="w-12 h-12 bg-mvm-yellow rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="w-6 h-6 text-black" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Sürdürülebilirlik</h3>
              <p className="text-gray-700">
                Çevreye duyarlı projeler destekleyerek, gelecek nesillere daha yaşanabilir 
                bir Konya bırakmayı amaçlıyoruz.
              </p>
            </div>
          </div>
        </div>

        {/* Why Choose Us */}
        <div className="bg-white rounded-2xl p-8 shadow-2xl">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">Neden MVM Gayrimenkul?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-mvm-yellow rounded-full mt-2"></div>
                <div>
                  <h4 className="font-semibold text-gray-900">15+ Yıl Deneyim</h4>
                  <p className="text-gray-700 text-sm">Konya gayrimenkul piyasasında uzun yıllara dayanan tecrübemiz</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-mvm-yellow rounded-full mt-2"></div>
                <div>
                  <h4 className="font-semibold text-gray-900">Geniş Portföy</h4>
                  <p className="text-gray-700 text-sm">Satılık ve kiralık konut, işyeri, arsa seçenekleri</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-mvm-yellow rounded-full mt-2"></div>
                <div>
                  <h4 className="font-semibold text-gray-900">Uzman Ekip</h4>
                  <p className="text-gray-700 text-sm">Alanında uzman danışmanlarımızla profesyonel hizmet</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-mvm-yellow rounded-full mt-2"></div>
                <div>
                  <h4 className="font-semibold text-gray-900">Hızlı Süreç</h4>
                  <p className="text-gray-700 text-sm">Alım-satım ve kiralama işlemlerinde hızlı çözümler</p>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-mvm-yellow rounded-full mt-2"></div>
                <div>
                  <h4 className="font-semibold text-gray-900">Güvenli İşlemler</h4>
                  <p className="text-gray-700 text-sm">Tüm yasal süreçlerde güvenli ve şeffaf işlem garantisi</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-mvm-yellow rounded-full mt-2"></div>
                <div>
                  <h4 className="font-semibold text-gray-900">Ücretsiz Danışmanlık</h4>
                  <p className="text-gray-700 text-sm">Tüm müşterilerimize ücretsiz gayrimenkul danışmanlığı</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-mvm-yellow rounded-full mt-2"></div>
                <div>
                  <h4 className="font-semibold text-gray-900">7/24 Destek</h4>
                  <p className="text-gray-700 text-sm">Müşteri hizmetlerimiz her zaman ulaşılabilir durumda</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-mvm-yellow rounded-full mt-2"></div>
                <div>
                  <h4 className="font-semibold text-gray-900">Yerel Bilgi</h4>
                  <p className="text-gray-700 text-sm">Konya'nın her bölgesine dair detaylı piyasa bilgisi</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}