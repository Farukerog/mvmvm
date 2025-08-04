import { useQuery } from "@tanstack/react-query";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Building2, Users, Trophy, MapPin, Phone, Mail, Star, CheckCircle, Award, Target, Heart, Shield } from "lucide-react";

export default function About() {
  const { data: consultants = [] } = useQuery<any[]>({
    queryKey: ["/api/consultants"],
  });

  const { data: properties = [] } = useQuery<any[]>({
    queryKey: ["/api/properties"],
  });

  const stats = [
    { number: "15+", label: "Yıllık Tecrübe", icon: Trophy },
    { number: properties.length.toString(), label: "Aktif İlan", icon: Building2 },
    { number: consultants.length.toString(), label: "Uzman Danışman", icon: Users },
    { number: "1000+", label: "Mutlu Müşteri", icon: Star },
  ];

  const values = [
    {
      title: "Güvenilirlik",
      description: "Müşterilerimize şeffaf ve dürüst hizmet anlayışıyla yaklaşıyoruz.",
      icon: Shield,
      color: "bg-blue-50 text-blue-600"
    },
    {
      title: "Müşteri Odaklılık",
      description: "Her müşterimizin ihtiyaçlarını anlayarak kişiselleştirilmiş çözümler sunuyoruz.",
      icon: Heart,
      color: "bg-red-50 text-red-600"
    },
    {
      title: "Profesyonellik",
      description: "Sektördeki uzman kadromuzla en yüksek kalitede hizmet veriyoruz.",
      icon: Award,
      color: "bg-purple-50 text-purple-600"
    },
    {
      title: "Başarı Odaklılık",
      description: "Müşterilerimizin hedeflerine ulaşmasını sağlamak birinci önceliğimizdir.",
      icon: Target,
      color: "bg-green-50 text-green-600"
    }
  ];

  const services = [
    "Gayrimenkul Alım-Satım Danışmanlığı",
    "Yatırım Danışmanlığı",
    "Emlak Değerleme Hizmetleri",
    "İpotekli Satış Danışmanlığı",
    "Kiralama ve Portföy Yönetimi",
    "Hukuki Süreç Takibi",
    "Pazar Analizi ve Raporlama",
    "After-Sales Müşteri Hizmetleri"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white">
      <Header />

      {/* Hero Section */}
      <section className="pt-32 pb-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-5 bg-center bg-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-mvm-yellow/20 via-transparent to-mvm-yellow/20" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <Badge className="mb-6 bg-mvm-yellow text-black font-semibold px-4 py-2 text-lg">
              KONYA'NIN GÜVENİLİR GAYRİMENKUL PARTNERI
            </Badge>
            <h1 className="text-5xl md:text-7xl font-bold mb-8 leading-tight">
              <span className="text-mvm-yellow drop-shadow-2xl">MVM</span>{" "}
              <span className="bg-gradient-to-r from-yellow-200 via-yellow-300 to-yellow-400 bg-clip-text text-transparent drop-shadow-lg">
                Gayrimenkul
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-yellow-100 leading-relaxed max-w-3xl mx-auto font-medium">
              15 yılı aşkın tecrübemizle Konya'da gayrimenkul sektörünün öncü firmalarından biri olarak, 
              müşterilerimize en kaliteli hizmeti sunma misyonuyla çalışıyoruz.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-black/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="text-center group">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-mvm-yellow rounded-full mb-4 group-hover:scale-110 transition-transform duration-300">
                    <Icon className="w-8 h-8 text-black" />
                  </div>
                  <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-yellow-300 via-yellow-400 to-yellow-500 bg-clip-text text-transparent mb-2 drop-shadow-lg">
                    {stat.number}
                  </div>
                  <div className="text-yellow-200 font-semibold">
                    {stat.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Company Story */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold mb-8">
                <span className="bg-gradient-to-r from-yellow-300 via-yellow-400 to-yellow-500 bg-clip-text text-transparent drop-shadow-lg">Hikayemiz</span>
              </h2>
              <div className="space-y-6 text-lg text-yellow-100 leading-relaxed font-medium">
                <p>
                  MVM Gayrimenkul, 2008 yılında Konya'da kurulmuş, güvenilirlik ve müşteri memnuniyeti 
                  prensibiyle hareket eden bir emlak firmasıdır. Şirketimiz, kurulduğu günden bu yana 
                  sektördeki değişimleri yakından takip ederek kendini sürekli yenilemiştir.
                </p>
                <p>
                  Meram, Selçuklu ve Karatay ilçelerinde geniş bir portföye sahip olan firmamız, 
                  müşterilerine konut, ticari gayrimenkul ve arsa konularında kapsamlı danışmanlık 
                  hizmetleri sunmaktadır.
                </p>
                <p>
                  Deneyimli kadromuz ve modern teknoloji altyapımızla, her müşterimizin ihtiyaçlarına 
                  özel çözümler geliştirerek, gayrimenkul yatırımlarında en doğru kararları vermelerine 
                  yardımcı oluyoruz.
                </p>
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-mvm-yellow/20 to-transparent rounded-3xl transform rotate-3"></div>
              <Card className="relative bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 overflow-hidden">
                <CardContent className="p-8">
                  <div className="space-y-6">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-mvm-yellow rounded-full flex items-center justify-center">
                        <MapPin className="w-6 h-6 text-black" />
                      </div>
                      <div>
                        <h3 className="font-bold text-yellow-200">Merkez Ofis</h3>
                        <p className="text-yellow-100">Meram, Konya</p>
                      </div>
                    </div>
                    <Separator className="bg-gray-600" />
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-mvm-yellow rounded-full flex items-center justify-center">
                        <Phone className="w-6 h-6 text-black" />
                      </div>
                      <div>
                        <h3 className="font-bold text-yellow-200">İletişim</h3>
                        <p className="text-yellow-100">444 68 63</p>
                      </div>
                    </div>
                    <Separator className="bg-gray-600" />
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-mvm-yellow rounded-full flex items-center justify-center">
                        <Mail className="w-6 h-6 text-black" />
                      </div>
                      <div>
                        <h3 className="font-bold text-yellow-200">E-posta</h3>
                        <p className="text-yellow-100">info@mvmgayrimenkul.com</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-black/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="bg-gradient-to-r from-yellow-300 via-yellow-400 to-yellow-500 bg-clip-text text-transparent drop-shadow-lg">Değerlerimiz</span>
            </h2>
            <p className="text-xl text-yellow-100 max-w-3xl mx-auto font-medium">
              İş yapış şeklimizi belirleyen temel prensiplerimiz
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <Card key={index} className="bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 group hover:border-mvm-yellow/50 transition-all duration-300">
                  <CardContent className="p-6 text-center">
                    <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${value.color} group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-bold text-yellow-200 mb-3">{value.title}</h3>
                    <p className="text-yellow-100 leading-relaxed font-medium">{value.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="bg-gradient-to-r from-yellow-300 via-yellow-400 to-yellow-500 bg-clip-text text-transparent drop-shadow-lg">Hizmetlerimiz</span>
            </h2>
            <p className="text-xl text-yellow-100 max-w-3xl mx-auto font-medium">
              Gayrimenkul alanında sunduğumuz profesyonel hizmetler
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {services.map((service, index) => (
              <div key={index} className="flex items-center space-x-4 p-6 bg-gradient-to-r from-gray-800/50 to-gray-900/50 rounded-2xl border border-gray-700 hover:border-mvm-yellow/50 transition-all duration-300 group">
                <div className="flex-shrink-0">
                  <CheckCircle className="w-6 h-6 text-mvm-yellow group-hover:scale-110 transition-transform duration-300" />
                </div>
                <span className="text-lg text-yellow-100 group-hover:text-yellow-50 transition-colors duration-300 font-medium">
                  {service}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 bg-gradient-to-r from-mvm-yellow/10 via-transparent to-mvm-yellow/10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            <Card className="bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700">
              <CardContent className="p-8">
                <div className="text-center mb-6">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-mvm-yellow rounded-full mb-4">
                    <Target className="w-8 h-8 text-black" />
                  </div>
                  <h3 className="text-3xl font-bold bg-gradient-to-r from-yellow-300 via-yellow-400 to-yellow-500 bg-clip-text text-transparent">Misyonumuz</h3>
                </div>
                <p className="text-lg text-yellow-100 leading-relaxed text-center font-medium">
                  Konya'da gayrimenkul sektöründe müşteri memnuniyetini en üst seviyede tutarak, 
                  güvenilir, şeffaf ve profesyonel hizmet anlayışımızla sektörün lider firması 
                  olmak ve müşterilerimizin gayrimenkul yatırımlarında en doğru kararları 
                  vermelerine yardımcı olmaktır.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700">
              <CardContent className="p-8">
                <div className="text-center mb-6">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-mvm-yellow rounded-full mb-4">
                    <Star className="w-8 h-8 text-black" />
                  </div>
                  <h3 className="text-3xl font-bold bg-gradient-to-r from-yellow-300 via-yellow-400 to-yellow-500 bg-clip-text text-transparent">Vizyonumuz</h3>
                </div>
                <p className="text-lg text-yellow-100 leading-relaxed text-center font-medium">
                  Türkiye'nin ve bölgenin en güvenilir gayrimenkul firması olarak, 
                  teknoloji ve inovasyonu kullanarak müşterilerimize en kaliteli hizmeti 
                  sunmak, sektörde standartları belirleyen öncü firma olmak ve sürdürülebilir 
                  büyüme ile gelecek nesillere değer katmaktır.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}